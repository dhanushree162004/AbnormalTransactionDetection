import numpy as np
import pandas as pd
import json

EXCHANGES = ["binance", "coinbase", "huobi", "kraken", "kucoin"]

def load(ex):
    df = pd.read_csv(f"/Users/dhanushree/Desktop/Thesis/Pipeline/exchange/feature/{ex}_ft.csv")
    raw = df.values.astype(float)
    scaled = raw.copy()
    from sklearn.preprocessing import MinMaxScaler
    scalers = []
    for j in range(raw.shape[1]):
        s = MinMaxScaler((0, 1))
        scaled[:, j] = s.fit_transform(scaled[:, j].reshape(-1, 1)).reshape(-1)
        scalers.append(s)
    return raw, scaled, scalers

def data_split(data, seq_len=10, train_rate=0.8, pre_len=1):
    n = len(data); ts = int(n * train_rate)
    trX, trY, teX, teY = [], [], [], []
    for i in range(ts - seq_len - pre_len):
        a = data[i:i + seq_len + pre_len]; trX.append(a[:seq_len]); trY.append(a[seq_len:seq_len + pre_len, 0])
    for i in range(ts - seq_len - pre_len, n - pre_len - seq_len):
        b = data[i:i + seq_len + pre_len]; teX.append(b[:seq_len]); teY.append(b[seq_len:seq_len + pre_len, 0])
    return np.array(trX), np.array(trY), np.array(teX), np.array(teY), ts

results = {"ha": {}, "arima": {}}

for ex in EXCHANGES:
    raw, scaled, scalers = load(ex)
    trX, trY, teX, teY, ts = data_split(scaled)
    _, _, _, teY_raw, _ = data_split(raw)
    real = teY_raw[:, 0]
    std = np.std(real)
    
    # HA
    ha = np.array([np.mean(teX[j][:, 0]) for j in range(len(teX))])
    ha_real = scalers[0].inverse_transform(np.array(scaled[:ts, 0].tolist() + ha.tolist()).reshape(-1, 1))[ts:, 0]
    ha_upper = ha_real + 3 * std
    results["ha"][ex] = int(sum(1 for i in range(len(real)) if real[i] > ha_upper[i]))
    
    # ARIMA
    try:
        from statsmodels.tsa.arima.model import ARIMA
        import warnings
        warnings.filterwarnings("ignore")
        sc = scaled[:, 0]; hist = list(sc[:ts]); preds = []
        for t in range(ts, len(sc)):
            try:
                preds.append(float(ARIMA(hist, order=(2, 1, 2)).fit().forecast()[0]))
            except Exception:
                preds.append(hist[-1])
            hist.append(sc[t])
        ar_real = scalers[0].inverse_transform(np.array(sc[:ts].tolist() + preds).reshape(-1, 1))[ts:, 0]
        ar_upper = ar_real + 3 * std
        results["arima"][ex] = int(sum(1 for i in range(len(real)) if real[i] > ar_upper[i]))
    except:
        results["arima"][ex] = 0

print(json.dumps(results, indent=2))
