from __future__ import annotations

import importlib.util
import json
import os
import sys
import threading
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent
PIPELINE_DIR = ROOT / "pipeline"
FEATURE_DIR = PIPELINE_DIR / "exchange" / "feature"
os.chdir(PIPELINE_DIR)
sys.path.insert(0, str(PIPELINE_DIR))
os.environ.setdefault("KERAS_BACKEND", "tensorflow")

_spec = importlib.util.spec_from_file_location("research_abnormal_detection", PIPELINE_DIR / "abnormal_detection.py")
if _spec is None or _spec.loader is None:
    raise RuntimeError("Could not load the research abnormal_detection.py module")
research = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(research)

EXCHANGES = list(research.exchanges)
BEGIN_DATES = dict(zip(EXCHANGES, research.beginDates))
END_DATES = dict(zip(EXCHANGES, research.endDates))
CACHE: dict[str, dict] = {}
LOCK = threading.Lock()


def _date_for(exchange: str, test_position: int) -> str:
    return (datetime.strptime(BEGIN_DATES[exchange], "%Y-%m-%d") + timedelta(days=int(test_position))).strftime("%Y-%m-%d")


def run_exchange(exchange: str, engine: str) -> dict:
    if exchange not in EXCHANGES:
        raise ValueError(f"Unknown exchange: {exchange}")

    engine_configs = {
        "de-lstm": {"name": "DE-LSTM + Temporal Attention", "method": "LSTM", "att": True, "units": 104, "seq": 5, "batch": 51},
        "lstm_attn": {"name": "LSTM + Temporal Attention", "method": "LSTM", "att": True, "units": 64, "seq": 10, "batch": 64},
        "gru_attn": {"name": "GRU + Temporal Attention", "method": "GRU", "att": True, "units": 64, "seq": 10, "batch": 64},
        "rnn_attn": {"name": "RNN + Temporal Attention", "method": "RNN", "att": True, "units": 64, "seq": 10, "batch": 64},
        "lstm": {"name": "Vanilla LSTM", "method": "LSTM", "att": False, "units": 64, "seq": 10, "batch": 64},
    }
    
    cfg = engine_configs.get(engine, engine_configs["de-lstm"])
    
    n_units, seq_len, batch_size, epochs = cfg["units"], cfg["seq"], cfg["batch"], 50
    df = pd.read_csv(FEATURE_DIR / f"{exchange}_ft.csv")
    data = df.values.astype(np.float64)
    time_len, n_features = data.shape
    train_rate = 0.8
    train_size = int(time_len * train_rate)

    _, _, _, testY = research.data_split(data, train_rate=train_rate, seq_len=seq_len)
    scaled_data = data.copy()
    scalers = []
    for j in range(n_features):
        scaler = research.MinMaxScaler(feature_range=(0, 1))
        scaled_data[:, j] = scaler.fit_transform(scaled_data[:, j].reshape(-1, 1)).reshape(-1)
        scalers.append(scaler)
    trainX1, trainY1, testX1, testY1 = research.data_split(scaled_data, train_rate=train_rate, seq_len=seq_len)

    import random
    random.seed(1)
    np.random.seed(1)
    research.tensorflow.random.set_seed(2)
    research.K.clear_session()
    
    if cfg["att"]:
        model = research.model_lstm_att(seq_len, n_features, n_units, method=cfg["method"])
    else:
        model = research.model_lstm(seq_len, n_features, n_units)
        
    model.compile(optimizer=research.optimizers.Adam(), loss="mse")
    model.fit(trainX1, trainY1, epochs=epochs, batch_size=batch_size,
              validation_data=(testX1, testY1), verbose=0, shuffle=False)

    pred_scaled = model.predict(testX1, verbose=0).reshape(-1)
    rmse, mae, mape, r2, _, _ = research.evaluation(testY1.reshape(-1), pred_scaled)

    pred_for_inverse = np.concatenate([scaled_data[:train_size, 0], pred_scaled]).reshape(-1, 1)
    pred_usd = scalers[0].inverse_transform(pred_for_inverse).reshape(-1)[train_size:]
    actual_usd = testY[:, 0].reshape(-1)

    sigma = float(np.std(actual_usd))
    upper = pred_usd + 3.0 * sigma
    lower = pred_usd - 3.0 * sigma
    anomaly_mask = actual_usd > upper
    anomaly_positions = np.where(anomaly_mask)[0].astype(int).tolist()

    series = []
    for i, (actual, predicted, up, low) in enumerate(zip(actual_usd, pred_usd, upper, lower)):
        series.append({
            "position": i,
            "date": _date_for(exchange, i),
            "actual": float(actual),
            "predicted": float(predicted),
            "upper": float(up),
            "lower": float(low),
            "anomaly": bool(anomaly_mask[i]),
        })

    alerts = []
    for pos in anomaly_positions:
        source_index = train_size + pos
        if source_index < len(df):
            row = df.iloc[source_index].to_dict()
        else:
            row = {}
        item = series[pos].copy()
        item["features"] = {k: float(v) for k, v in row.items()}
        item["deviation_percent"] = float((actual_usd[pos] - upper[pos]) / max(abs(upper[pos]), 1e-12) * 100.0)
        alerts.append(item)

    return {
        "exchange": exchange,
        "engine": cfg["name"],
        "source": "Runtime execution of Pipeline/abnormal_detection.py",
        "configuration": {
            "hidden_units": n_units, "sequence_length": seq_len, "batch_size": batch_size,
            "epochs": epochs, "train_split": "80% chronological / 20% test", "shuffle": False,
            "threshold": "prediction + 3σ(actual test-period target)",
        },
        "rows": int(time_len), "train_rows": int(train_size), "test_points": int(len(actual_usd)),
        "begin_date": BEGIN_DATES[exchange], "end_date": END_DATES[exchange], "sigma": sigma,
        "metrics": {"rmse_scaled": float(rmse), "mae_scaled": float(mae), "mape_scaled": float(mape), "r2_scaled": float(r2)},
        "anomaly_count": len(alerts), "anomaly_positions": anomaly_positions,
        "alerts": alerts, "series": series,
        "generated_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }


class Handler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        body = json.dumps(payload, allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self._send(200, {"status": "ok", "engine": "research-pipeline", "exchanges": EXCHANGES})
            return
        if parsed.path != "/api/run-analysis":
            self._send(404, {"error": "Not found"})
            return
        exchange = parse_qs(parsed.query).get("exchange", ["binance"])[0].lower()
        engine = parse_qs(parsed.query).get("engine", ["de-lstm"])[0].lower()
        cache_key = f"{exchange}_{engine}"
        try:
            with LOCK:
                if cache_key not in CACHE:
                    print(f"[research-api] Running actual pipeline for {exchange} with {engine}...")
                    CACHE[cache_key] = run_exchange(exchange, engine)
                else:
                    print(f"[research-api] Serving runtime cache for {cache_key}.")
                self._send(200, CACHE[cache_key])
        except Exception as exc:
            print(f"[research-api] ERROR: {exc}")
            self._send(500, {
                "error": str(exc), "type": type(exc).__name__,
                "hint": "Install the thesis requirements including TensorFlow 2.21 and restart the API."
            })

    def log_message(self, fmt, *args):
        print("[research-api] " + fmt % args)


if __name__ == "__main__":
    print("CryptoGuard Research API")
    print("Runtime engine: Pipeline/abnormal_detection.py")
    print("Endpoint: http://127.0.0.1:8000/api/run-analysis?exchange=binance")
    ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
