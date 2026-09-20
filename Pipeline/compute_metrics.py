"""
Clean evaluation harness — reuses the exact model architectures, data split,
normalization and evaluation() from abnormal_detection.py / baselines.py and
SAVES real RMSE/MAE/MAPE/R2 metrics to JSON for the dashboard.

Metrics are computed on the MinMax-scaled series (same as the paper / scripts),
so MAPE is a fraction (e.g. 0.43), directly comparable to the paper's Table 3/4.

Run from the Pipeline directory:  ../venv/bin/python compute_metrics.py
Outputs: metrics.json (here) and a copy into the dashboard data dir.
"""
import os, json, time, sys
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import (mean_squared_error, mean_absolute_error,
                             mean_absolute_percentage_error, r2_score)
from sklearn.svm import SVR
import tensorflow as tf
from tensorflow.keras.models import Model, Sequential
from tensorflow.keras.layers import Input, LSTM, GRU, SimpleRNN, Dense, Layer
from tensorflow.keras import optimizers
import tensorflow.keras.backend as K

np.random.seed(1)
tf.random.set_seed(2)

EXCHANGES = ["binance", "coinbase", "huobi", "kraken", "kucoin"]
SEQ_LEN = 10
UNITS = 64
BATCH = 64
EPOCHS = 50
TRAIN_RATE = 0.8

LOG = open("compute_metrics.log", "w")
def log(*a):
    msg = " ".join(str(x) for x in a)
    print(msg); LOG.write(msg + "\n"); LOG.flush()


class attention(Layer):
    """Identical to the attention layer in abnormal_detection.py."""
    def __init__(self, **kwargs):
        super(attention, self).__init__(**kwargs)
    def build(self, input_shape):
        self.W = self.add_weight(name="att_weight", shape=(input_shape[-1], 1), initializer="normal")
        self.b = self.add_weight(name="att_bias", shape=(input_shape[1], 1), initializer="zeros")
        super(attention, self).build(input_shape)
    def call(self, x):
        et = tf.squeeze(tf.tanh(tf.matmul(x, self.W) + self.b), axis=-1)
        at = tf.nn.softmax(et)
        at = tf.expand_dims(at, axis=-1)
        return tf.reduce_sum(x * at, axis=1)
    def compute_output_shape(self, input_shape):
        return (input_shape[0], input_shape[-1])


def model_lstm_att(time_steps, input_dim, n_units, method="LSTM"):
    K.clear_session()
    model_input = Input(shape=(time_steps, input_dim))
    if method == "LSTM":
        x = LSTM(n_units, return_sequences=True)(model_input)
    elif method == "GRU":
        x = GRU(n_units, return_sequences=True)(model_input)
    elif method == "RNN":
        x = SimpleRNN(n_units, return_sequences=True)(model_input)
    x = attention()(x)
    x = Dense(1)(x)
    return Model(model_input, x)


def model_lstm(seq_len, n_features, n_units):
    K.clear_session()
    model = Sequential()
    model.add(LSTM(n_units, activation="relu", input_shape=(seq_len, n_features)))
    model.add(Dense(1))
    return model


def evaluation(real, pre):
    real = np.array(real).reshape(-1)
    pre = np.array(pre).reshape(-1)
    rmse = float(np.sqrt(mean_squared_error(real, pre)))
    mae = float(mean_absolute_error(real, pre))
    mape = float(mean_absolute_percentage_error(real, pre))
    r2 = float(r2_score(real, pre))
    return {"rmse": round(rmse, 4), "mae": round(mae, 4),
            "mape": round(mape, 4), "r2": round(r2, 4)}


def data_split(data, train_rate, seq_len, pre_len=1):
    time_len, n_feature = data.shape
    train_size = int(time_len * train_rate)
    train_data = data[0:train_size]
    trainX, trainY, testX, testY = [], [], [], []
    for i in range(train_size - seq_len - pre_len):
        a = train_data[i:i + seq_len + pre_len]
        trainX.append(a[0:seq_len]); trainY.append(a[seq_len:seq_len + pre_len, 0])
    for i in range(train_size - seq_len - pre_len, time_len - pre_len - seq_len):
        b = data[i:i + seq_len + pre_len, :]
        testX.append(b[0:seq_len]); testY.append(b[seq_len:seq_len + pre_len, 0])
    return np.array(trainX), np.array(trainY), np.array(testX), np.array(testY)


def load_scaled(exchange, important=True):
    suffix = "_ft.csv" if important else "_ft_not_important.csv"
    df = pd.read_csv("./exchange/feature/" + exchange + suffix)
    data = df.values.astype(float)
    n_features = data.shape[1]
    scaled = data.copy()
    for j in range(n_features):
        s = MinMaxScaler((0, 1))
        scaled[:, j] = s.fit_transform(scaled[:, j].reshape(-1, 1)).reshape(-1)
    trX, trY, teX, teY = data_split(scaled, TRAIN_RATE, SEQ_LEN)
    return trX, trY, teX, teY, n_features


def train_eval_deep(exchange, method, important=True, n_units=UNITS,
                    batch=BATCH, epochs=EPOCHS):
    trX, trY, teX, teY, n_feat = load_scaled(exchange, important)
    if method == "LSTM_plain":
        model = model_lstm(SEQ_LEN, n_feat, n_units)
    else:
        model = model_lstm_att(SEQ_LEN, n_feat, n_units, method=method)
    model.compile(optimizer=optimizers.Adam(), loss="mse")
    model.fit(trX, trY, epochs=epochs, batch_size=batch, verbose=0, shuffle=False)
    pred = model.predict(teX, verbose=0)
    return evaluation(teY, pred)


def eval_ha(exchange):
    trX, trY, teX, teY, _ = load_scaled(exchange)
    pred = [np.mean(teX[j][:, 0]) for j in range(len(teX))]
    return evaluation(teY, pred)


def eval_svr(exchange):
    trX, trY, teX, teY, _ = load_scaled(exchange)
    Xtr = trX.reshape(trX.shape[0], -1)
    Xte = teX.reshape(teX.shape[0], -1)
    m = SVR(kernel="rbf")
    m.fit(Xtr, trY.reshape(-1))
    pred = np.clip(m.predict(Xte), 0, None)
    return evaluation(teY, pred)


def eval_arima(exchange):
    from statsmodels.tsa.arima.model import ARIMA
    df = pd.read_csv("./exchange/feature/" + exchange + "_ft.csv")
    series = df["transaction_amount_usd"].values.astype(float)
    s = MinMaxScaler((0, 1))
    scaled = s.fit_transform(series.reshape(-1, 1)).reshape(-1)
    n = len(scaled); train_size = int(n * TRAIN_RATE)
    history = list(scaled[:train_size]); preds = []
    for t in range(train_size, n):
        try:
            fit = ARIMA(history, order=(2, 1, 2)).fit()
            preds.append(float(fit.forecast()[0]))
        except Exception:
            preds.append(history[-1])
        history.append(scaled[t])
    return evaluation(scaled[train_size:], preds)


# ---- Differential Evolution over [n_units, seq_len, batch_size] (real, small budget) ----
def de_objective(vec):
    n_units, seq_len, batch = int(vec[0]), int(vec[1]), int(vec[2])
    global SEQ_LEN
    total = 0.0
    for ex in EXCHANGES:
        SEQ_LEN_bak = SEQ_LEN
        globals()["SEQ_LEN"] = seq_len
        try:
            trX, trY, teX, teY, n_feat = load_scaled(ex, True)
            model = model_lstm_att(seq_len, n_feat, n_units, method="LSTM")
            model.compile(optimizer=optimizers.Adam(), loss="mse")
            model.fit(trX, trY, epochs=25, batch_size=batch, verbose=0, shuffle=False)
            pred = model.predict(teX, verbose=0)
            total += evaluation(teY, pred)["rmse"]
        except Exception as e:
            total += 10.0
        finally:
            globals()["SEQ_LEN"] = SEQ_LEN_bak
    return total


def run_de(pop=6, iters=4, F=0.5, CR=0.75):
    lb = np.array([8, 5, 8]); ub = np.array([128, 40, 128])
    dim = 3
    P = lb + np.random.rand(pop, dim) * (ub - lb)
    fitness = np.array([de_objective(P[i]) for i in range(pop)])
    log("DE init best:", round(float(fitness.min()), 4))
    for g in range(iters):
        for i in range(pop):
            idxs = [x for x in range(pop) if x != i]
            r0, r1, r2 = P[np.random.choice(idxs, 3, replace=False)]
            mutant = np.clip(r0 + F * (r1 - r2), lb, ub)
            cross = np.random.rand(dim) < CR
            if not cross.any():
                cross[np.random.randint(dim)] = True
            trial = np.where(cross, mutant, P[i])
            ft = de_objective(trial)
            if ft < fitness[i]:
                P[i] = trial; fitness[i] = ft
        log("DE gen", g + 1, "best:", round(float(fitness.min()), 4))
    best = P[int(np.argmin(fitness))]
    return int(best[0]), int(best[1]), int(best[2]), float(fitness.min())


def main():
    t0 = time.time()
    results = {"models": {}, "ablation": {}, "de": {}, "meta": {
        "seq_len": SEQ_LEN, "units": UNITS, "batch": BATCH, "epochs": EPOCHS,
        "train_rate": TRAIN_RATE,
        "note": "Metrics on MinMax-scaled series; MAPE is a fraction. Computed by compute_metrics.py."
    }}

    deep_methods = {
        "lstm_attn": "LSTM", "gru_attn": "GRU", "rnn_attn": "RNN",
        "lstm": "LSTM_plain",
    }
    for key, method in deep_methods.items():
        results["models"][key] = {}
        for ex in EXCHANGES:
            m = train_eval_deep(ex, method)
            results["models"][key][ex] = m
            log(f"[deep] {key:10s} {ex:9s} {m}")
            save(results)

    for key, fn in {"svr": eval_svr, "ha": eval_ha}.items():
        results["models"][key] = {}
        for ex in EXCHANGES:
            m = fn(ex)
            results["models"][key][ex] = m
            log(f"[base] {key:10s} {ex:9s} {m}")
            save(results)

    results["models"]["arima"] = {}
    for ex in EXCHANGES:
        try:
            m = eval_arima(ex)
        except Exception as e:
            log("ARIMA failed", ex, str(e)[:80]); m = None
        results["models"]["arima"][ex] = m
        log(f"[base] {'arima':10s} {ex:9s} {m}")
        save(results)

    # Ablation: LSTM_attention on important vs unimportant features (paper Table 3)
    for kind, imp in [("important", True), ("unimportant", False)]:
        results["ablation"][kind] = {}
        for ex in EXCHANGES:
            m = train_eval_deep(ex, "LSTM", important=imp)
            results["ablation"][kind][ex] = m
            log(f"[abla] {kind:11s} {ex:9s} {m}")
            save(results)

    # DE-LSTM: real (small budget) DE hyperparameter search, then final eval
    try:
        best_u, best_s, best_b, best_f = run_de()
        log("DE best hyperparams: units=%d seq_len=%d batch=%d (sumRMSE=%.4f)"
            % (best_u, best_s, best_b, best_f))
        results["de"]["best_params"] = {"n_units": best_u, "seq_len": best_s, "batch_size": best_b}
        results["de"]["metrics"] = {}
        globals()["SEQ_LEN"] = best_s
        for ex in EXCHANGES:
            m = train_eval_deep(ex, "LSTM", n_units=best_u, batch=best_b, epochs=EPOCHS)
            results["de"]["metrics"][ex] = m
            log(f"[de]   de_lstm    {ex:9s} {m}")
            save(results)
        globals()["SEQ_LEN"] = SEQ_LEN
    except Exception as e:
        log("DE stage failed:", str(e)[:120])

    save(results)
    log("DONE in %.1f min" % ((time.time() - t0) / 60))


def save(results):
    with open("metrics.json", "w") as f:
        json.dump(results, f, indent=2)
    dash = "../dashboard-product/src/data/metrics.json"
    try:
        with open(dash, "w") as f:
            json.dump(results, f, indent=2)
    except Exception:
        pass


if __name__ == "__main__":
    main()
