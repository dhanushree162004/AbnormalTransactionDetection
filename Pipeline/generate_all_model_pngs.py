"""
Regenerate ALL model forecast PNGs directly from the live server API.
This guarantees 100% consistency between the graph red dots and the KPI anomaly counts.
Run from: /Users/dhanushree/Desktop/Thesis/Pipeline
"""
import os, sys
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False
import numpy as np

ROOT = Path('/Users/dhanushree/Desktop/Thesis/work_functional/research_backend')
sys.path.insert(0, str(ROOT))
import server

PUB = "/Users/dhanushree/Desktop/Thesis/work_functional/public/thesis_figures"
TITLE = {"binance": "Binance", "coinbase": "Coinbase", "huobi": "Huobi (HTX)", "kraken": "Kraken", "kucoin": "KuCoin"}

# Map: (server engine id) -> output path template
MODEL_PATHS = {
    "de-lstm":    f"{PUB}/deep_learning/de_lstm_prediction_{{ex}}.png",
    "lstm_attn":  f"{PUB}/deep_learning/lstm_lstm_prediction_{{ex}}_LSTM_attention_prediction.png",
    "gru_attn":   f"{PUB}/deep_learning/gru_gru_prediction_{{ex}}_GRU_attention_prediction.png",
    "rnn_attn":   f"{PUB}/deep_learning/rnn_rnn_prediction_{{ex}}_RNN_attention_prediction.png",
    "lstm":       f"{PUB}/deep_learning/lstm_prediction_{{ex}}_LSTM_prediction.png",
    "svr":        f"{PUB}/baselines/{{ex}}_svr.png",
}

MODEL_LABELS = {
    "de-lstm":   "DE-LSTM + Temporal Attention",
    "lstm_attn": "LSTM + Temporal Attention",
    "gru_attn":  "GRU + Temporal Attention",
    "rnn_attn":  "RNN + Temporal Attention",
    "lstm":      "Vanilla LSTM",
    "svr":       "SVR",
}


def plot_pred(real, pred, title, algo, path):
    std = np.std(real)
    upper = pred + 3 * std
    lower = pred - 3 * std
    ax_x = np.arange(len(real))
    anom = [(i, real[i]) for i in range(len(real)) if real[i] > upper[i]]

    fig, ax = plt.subplots(figsize=(10, 4), dpi=150)
    ax.plot(ax_x, real,  label="Actual",             color="#2563eb", linewidth=1.6)
    ax.plot(ax_x, pred,  label="Predicted",           color="#f59e0b", linewidth=1.6)
    ax.plot(ax_x, upper, "--", color="#94a3b8", linewidth=1, label="Upper bound (+3σ)")
    ax.plot(ax_x, lower, "--", color="#94a3b8", linewidth=1, label="Lower bound (−3σ)")
    if anom:
        ax.scatter([a[0] for a in anom], [a[1] for a in anom],
                   color="red", s=15, zorder=5, label=f"Anomaly detected ({len(anom)})")

    ax.set_title(f"{title}: {algo} forecast", fontsize=12)
    ax.set_xlabel("Time (test days)")
    ax.set_ylabel("Transaction Volume (USD)")
    ax.grid(True, linestyle="--", alpha=0.4)
    ax.legend(loc="upper left", fontsize=8)
    fig.tight_layout()
    fig.savefig(path)
    plt.close(fig)
    print(f"  → saved ({len(anom)} anomalies): {os.path.basename(path)}")


for engine_id, path_tmpl in MODEL_PATHS.items():
    algo_label = MODEL_LABELS[engine_id]
    print(f"\n=== {algo_label} ===")
    for ex in server.EXCHANGES:
        print(f"  {ex}...", end=" ", flush=True)
        try:
            res = server.run_exchange(ex, engine_id)
            real = np.array([s["actual"]    for s in res["series"]])
            pred = np.array([s["predicted"] for s in res["series"]])
            out_path = path_tmpl.format(ex=ex)
            os.makedirs(os.path.dirname(out_path), exist_ok=True)
            plot_pred(real, pred, TITLE[ex], algo_label, out_path)
        except Exception as e:
            print(f"  FAILED: {e}")

print("\n\nALL DONE — all model PNGs regenerated from live API.")
