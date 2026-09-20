"""
Regenerate all dashboard figures with English labels (no Chinese), saving them
directly into the dashboard's public/thesis_figures with the existing filenames.

Reuses the same architectures / split / scaling as compute_metrics.py.
Run from the Pipeline directory:  ../venv/bin/python regen_figures.py
"""
import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False
from sklearn.preprocessing import MinMaxScaler
from sklearn.svm import SVR
from sklearn.cluster import KMeans, DBSCAN, Birch, OPTICS
import tensorflow as tf
from tensorflow.keras.models import Model, Sequential
from tensorflow.keras.layers import Input, LSTM, GRU, SimpleRNN, Dense, Layer
from tensorflow.keras import optimizers
import tensorflow.keras.backend as K

np.random.seed(1); tf.random.set_seed(2)

EXCHANGES = ["binance", "coinbase", "huobi", "kraken", "kucoin"]
TITLE = {"binance": "Binance", "coinbase": "Coinbase", "huobi": "Huobi (HTX)", "kraken": "Kraken", "kucoin": "KuCoin"}
SEQ = 10; UNITS = 64; BATCH = 64; EPOCHS = 50; TRAIN_RATE = 0.8
OUT = "../dashboard-product/public/thesis_figures"

for d in ["clustering", "baselines", "deep_learning", "anomalies"]:
    os.makedirs(f"{OUT}/{d}", exist_ok=True)


class attention(Layer):
    def build(self, input_shape):
        self.W = self.add_weight(name="att_weight", shape=(input_shape[-1], 1), initializer="normal")
        self.b = self.add_weight(name="att_bias", shape=(input_shape[1], 1), initializer="zeros")
        super().build(input_shape)
    def call(self, x):
        et = tf.squeeze(tf.tanh(tf.matmul(x, self.W) + self.b), axis=-1)
        at = tf.expand_dims(tf.nn.softmax(et), axis=-1)
        return tf.reduce_sum(x * at, axis=1)
    def compute_output_shape(self, s):
        return (s[0], s[-1])


def build_att(t, d, n, method):
    K.clear_session()
    mi = Input(shape=(t, d))
    x = {"LSTM": LSTM, "GRU": GRU, "RNN": SimpleRNN}[method](n, return_sequences=True)(mi)
    x = Dense(1)(attention()(x))
    return Model(mi, x)


def build_plain(t, d, n):
    K.clear_session()
    m = Sequential(); m.add(LSTM(n, activation="relu", input_shape=(t, d))); m.add(Dense(1))
    return m


def data_split(data, seq_len=SEQ, train_rate=TRAIN_RATE, pre_len=1):
    n = len(data); ts = int(n * train_rate)
    trX, trY, teX, teY = [], [], [], []
    for i in range(ts - seq_len - pre_len):
        a = data[i:i + seq_len + pre_len]; trX.append(a[:seq_len]); trY.append(a[seq_len:seq_len + pre_len, 0])
    for i in range(ts - seq_len - pre_len, n - pre_len - seq_len):
        b = data[i:i + seq_len + pre_len]; teX.append(b[:seq_len]); teY.append(b[seq_len:seq_len + pre_len, 0])
    return np.array(trX), np.array(trY), np.array(teX), np.array(teY), ts


def load(ex):
    df = pd.read_csv(f"./exchange/feature/{ex}_ft.csv")
    raw = df.values.astype(float)
    scaled = raw.copy(); scalers = []
    for j in range(raw.shape[1]):
        s = MinMaxScaler((0, 1)); scaled[:, j] = s.fit_transform(scaled[:, j].reshape(-1, 1)).reshape(-1); scalers.append(s)
    return raw, scaled, scalers


def plot_pred(ex, title, real, pred, path):
    std = np.std(real)
    upper = pred + 3 * std; lower = pred - 3 * std
    ax_x = np.arange(len(real))
    anom = [(i, real[i]) for i in range(len(real)) if real[i] > upper[i]]
    fig, ax = plt.subplots(figsize=(10, 4), dpi=150)
    ax.plot(ax_x, real, label="Actual", color="#2563eb", linewidth=1.6)
    ax.plot(ax_x, pred, label="Predicted", color="#f59e0b", linewidth=1.6)
    ax.plot(ax_x, upper, "--", color="#94a3b8", linewidth=1, label="Upper bound (+3σ)")
    ax.plot(ax_x, lower, "--", color="#94a3b8", linewidth=1, label="Lower bound (−3σ)")
    if anom:
        ax.scatter([a[0] for a in anom], [a[1] for a in anom], color="red", s=28, zorder=5, label="Anomaly detected")
    
    # Better extraction for algorithm name
    base_name = os.path.basename(path)
    if "_svr.png" in base_name: algo = "SVR"
    elif "_ha.png" in base_name: algo = "Historical Average"
    elif "_arima.png" in base_name: algo = "ARIMA"
    elif "GRU" in base_name: algo = "GRU"
    elif "RNN" in base_name: algo = "RNN"
    elif "LSTM" in base_name: algo = "LSTM"
    else: algo = base_name.split('_')[0].upper()
    
    ax.set_title(f"{title}: {algo} forecast", fontsize=12)
    ax.set_xlabel("Time (test days)"); ax.set_ylabel("Transaction Volume (USD)")
    ax.grid(True, linestyle="--", alpha=0.4); ax.legend(loc="upper left", fontsize=8)
    fig.tight_layout(); fig.savefig(path); plt.close(fig)


def deep_pred(ex, method):
    raw, scaled, scalers = load(ex)
    trX, trY, teX, teY, ts = data_split(scaled)
    n_feat = scaled.shape[1]
    model = build_plain(SEQ, n_feat, UNITS) if method == "LSTM_plain" else build_att(SEQ, n_feat, UNITS, method)
    model.compile(optimizer=optimizers.Adam(), loss="mse")
    hist = model.fit(trX, trY, epochs=EPOCHS, batch_size=BATCH, verbose=0, shuffle=False)
    pred_s = model.predict(teX, verbose=0)
    full = np.array(scaled[:ts, 0].tolist() + pred_s[:, 0].tolist()).reshape(-1, 1)
    pred_real = scalers[0].inverse_transform(full)[ts:, 0]
    _, _, _, teY_raw, _ = data_split(raw)
    real = teY_raw[:, 0]
    return real, pred_real, hist.history["loss"]


def plot_loss(ex, title, loss, path):
    fig, ax = plt.subplots(figsize=(6, 4), dpi=150)
    ax.plot(loss, color="#3b82f6")
    ax.set_title(f"{title}: training loss"); ax.set_xlabel("Epoch"); ax.set_ylabel("MSE loss")
    ax.grid(True, linestyle="--", alpha=0.4)
    fig.tight_layout(); fig.savefig(path); plt.close(fig)


def do_clustering():
    algos = {"DBSCAN": lambda: DBSCAN(eps=1000, min_samples=5),
             "K-Means": lambda: KMeans(n_clusters=3, n_init=10),
             "OPTICS": lambda: OPTICS(),
             "Birch": lambda: Birch(threshold=0.5, n_clusters=3)}
    palette = ["#3b82f6", "#10b981", "#a855f7", "#f59e0b", "#06b6d4", "#ef4444", "#64748b"]
    for ex in EXCHANGES:
        raw, _, _ = load(ex)
        vol = raw[:, 0]; ts = int(len(vol) * TRAIN_RATE)
        pts = np.array([[j, vol[j]] for j in range(ts, len(vol))])
        for name, mk in algos.items():
            labels = mk().fit_predict(pts)
            fig, ax = plt.subplots(figsize=(6, 4), dpi=150)
            for k in sorted(set(labels)):
                m = labels == k
                if k == -1:
                    ax.scatter(pts[m, 0], pts[m, 1], c="red", s=18, label="Noise")
                else:
                    ax.scatter(pts[m, 0], pts[m, 1], c=palette[k % len(palette)], s=18, label=f"Cluster {k}")
            ax.set_title(f"{TITLE[ex]}: {name} clustering"); ax.set_xlabel("Time"); ax.set_ylabel("Transaction Volume (USD)")
            ax.grid(True, linestyle="--", alpha=0.4); ax.legend(fontsize=7, loc="upper left")
            fig.tight_layout(); fig.savefig(f"{OUT}/clustering/{name}_{ex}.png"); plt.close(fig)
        print("clustering", ex)


def do_baselines():
    for ex in EXCHANGES:
        raw, scaled, scalers = load(ex)
        trX, trY, teX, teY, ts = data_split(scaled)
        _, _, _, teY_raw, _ = data_split(raw)
        real = teY_raw[:, 0]
        # HA
        ha = np.array([np.mean(teX[j][:, 0]) for j in range(len(teX))])
        ha_real = scalers[0].inverse_transform(np.array(scaled[:ts, 0].tolist() + ha.tolist()).reshape(-1, 1))[ts:, 0]
        plot_pred(ex, TITLE[ex], real, ha_real, f"{OUT}/baselines/{ex}_ha.png")
        # SVR
        m = SVR(kernel="rbf"); m.fit(trX.reshape(len(trX), -1), trY.reshape(-1))
        sp = np.clip(m.predict(teX.reshape(len(teX), -1)), 0, None)
        sp_real = scalers[0].inverse_transform(np.array(scaled[:ts, 0].tolist() + sp.tolist()).reshape(-1, 1))[ts:, 0]
        plot_pred(ex, TITLE[ex], real, sp_real, f"{OUT}/baselines/{ex}_svr.png")
        # ARIMA
        try:
            from statsmodels.tsa.arima.model import ARIMA
            sc = scaled[:, 0]; hist = list(sc[:ts]); preds = []
            for t in range(ts, len(sc)):
                try:
                    preds.append(float(ARIMA(hist, order=(2, 1, 2)).fit().forecast()[0]))
                except Exception:
                    preds.append(hist[-1])
                hist.append(sc[t])
            ar_real = scalers[0].inverse_transform(np.array(sc[:ts].tolist() + preds).reshape(-1, 1))[ts:, 0]
            plot_pred(ex, TITLE[ex], real, ar_real, f"{OUT}/baselines/{ex}_arima.png")
        except Exception as e:
            print("arima fail", ex, str(e)[:60])
        print("baselines", ex)


def do_deep():
    for ex in EXCHANGES:
        # GRU + attention
        real, pred, _ = deep_pred(ex, "GRU")
        plot_pred(ex, TITLE[ex], real, pred, f"{OUT}/deep_learning/gru_gru_prediction_{ex}_GRU_attention_prediction.png")
        # RNN + attention
        real, pred, _ = deep_pred(ex, "RNN")
        plot_pred(ex, TITLE[ex], real, pred, f"{OUT}/deep_learning/rnn_rnn_prediction_{ex}_RNN_attention_prediction.png")
        # LSTM + attention (deep_learning + anomalies + loss)
        real, pred, loss = deep_pred(ex, "LSTM")
        plot_pred(ex, TITLE[ex], real, pred, f"{OUT}/deep_learning/lstm_lstm_prediction_{ex}_LSTM_attention_prediction.png")
        plot_pred(ex, TITLE[ex], real, pred, f"{OUT}/anomalies/lstm_prediction_{ex}_LSTM_attention_prediction.png")
        plot_loss(ex, TITLE[ex] + " (LSTM+Attn)", loss, f"{OUT}/deep_learning/lstm_prediction{ex}_LSTM_attention_loss.png")
        # plain LSTM loss
        _, _, loss2 = deep_pred(ex, "LSTM_plain")
        plot_loss(ex, TITLE[ex] + " (LSTM)", loss2, f"{OUT}/deep_learning/lstm_prediction{ex}_LSTM_loss.png")
        print("deep", ex)


if __name__ == "__main__":
    do_clustering()
    do_baselines()
    do_deep()
    print("ALL DONE")
