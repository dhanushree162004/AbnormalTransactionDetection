"""Regenerate parameter-sensitivity figures with English labels (no Chinese).
Real sweeps: for each parameter value, train LSTM+Attention and record RMSE/MAE/MAPE,
normalized to [0,1] per metric (matching the original 'Normalized Value' plots).
Overwrites dashboard-product/public/thesis_figures/parameters/para_<Param>_<exchange>.png
"""
import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import numpy as np
import matplotlib.pyplot as plt
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error
from tensorflow.keras import optimizers
import regen_figures as R  # reuses attention, build_att, data_split, load, TITLE, EXCHANGES, OUT

PARAMS = {
    "Batch size": [16, 32, 64, 128, 256],
    "Number of hidden units": [16, 32, 64, 128],
    "Sequence length": [5, 10, 20, 40, 80],
}
EPOCHS = 30


def eval_cfg(ex, units, seq, batch):
    raw, scaled, scalers = R.load(ex)
    trX, trY, teX, teY, ts = R.data_split(scaled, seq_len=seq)
    m = R.build_att(seq, scaled.shape[1], units, "LSTM")
    m.compile(optimizer=optimizers.Adam(), loss="mse")
    m.fit(trX, trY, epochs=EPOCHS, batch_size=batch, verbose=0, shuffle=False)
    p = m.predict(teX, verbose=0).reshape(-1)
    real = teY.reshape(-1)
    return (float(np.sqrt(mean_squared_error(real, p))),
            float(mean_absolute_error(real, p)),
            float(mean_absolute_percentage_error(real, p)))


def norm(x):
    x = np.array(x, dtype=float)
    rng = x.max() - x.min()
    return (x - x.min()) / rng if rng > 1e-9 else x * 0 + 0.5


def main():
    for pname, vals in PARAMS.items():
        for ex in R.EXCHANGES:
            rmse, mae, mape = [], [], []
            for v in vals:
                if pname == "Batch size":
                    u, s, b = 64, 10, v
                elif pname == "Number of hidden units":
                    u, s, b = v, 10, 64
                else:
                    u, s, b = 64, v, 64
                r, a, mp = eval_cfg(ex, u, s, b)
                rmse.append(r); mae.append(a); mape.append(mp)
            fig, ax = plt.subplots(figsize=(6, 4), dpi=150)
            ax.plot(vals, norm(rmse), marker="o", color="#2563EB", label="RMSE")
            ax.plot(vals, norm(mae), marker="s", color="#F59E0B", label="MAE")
            ax.plot(vals, norm(mape), marker="^", color="#10B981", label="MAPE")
            ax.set_xlabel(pname)
            ax.set_ylabel("Normalized Value")
            ax.set_title(f"{R.TITLE[ex]}: {pname} sensitivity")
            ax.grid(True, linestyle="--", alpha=0.4)
            ax.legend()
            fig.tight_layout()
            fig.savefig(f"{R.OUT}/parameters/para_{pname}_{ex}.png")
            plt.close(fig)
            print(pname, ex)
    print("ALL DONE")


if __name__ == "__main__":
    main()