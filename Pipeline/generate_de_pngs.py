import os
import sys
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

# Change font settings
plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

# Import the live API
ROOT = Path('/Users/dhanushree/Desktop/Thesis/work_functional/research_backend')
sys.path.insert(0, str(ROOT))
import server

OUT = "/Users/dhanushree/Desktop/Thesis/work_functional/public/thesis_figures/deep_learning"
os.makedirs(OUT, exist_ok=True)

TITLE = {"binance": "Binance", "coinbase": "Coinbase", "huobi": "Huobi (HTX)", "kraken": "Kraken", "kucoin": "KuCoin"}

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
        # Smaller dot size so it doesn't bleed across the line visually
        ax.scatter([a[0] for a in anom], [a[1] for a in anom], color="red", s=15, zorder=5, label="Anomaly detected")
    
    ax.set_title(f"{title}: DE-LSTM forecast", fontsize=12)
    ax.set_xlabel("Time (test days)"); ax.set_ylabel("Transaction Volume (USD)")
    ax.grid(True, linestyle="--", alpha=0.4); ax.legend(loc="upper left", fontsize=8)
    fig.tight_layout(); fig.savefig(path); plt.close(fig)

for ex in server.EXCHANGES:
    print(f"Generating DE-LSTM for {ex}...")
    res = server.run_exchange(ex, 'de-lstm')
    
    # Reconstruct arrays from the series output
    series = res['series']
    real = np.array([s['actual'] for s in series])
    pred = np.array([s['predicted'] for s in series])
    
    plot_pred(ex, TITLE[ex], real, pred, f"{OUT}/de_lstm_prediction_{ex}.png")

print("DELSTM All Done.")
