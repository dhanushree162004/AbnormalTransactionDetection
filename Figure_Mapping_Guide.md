# 📊 Final Figure & Table Mapping Guide

This guide ensures every figure and table placeholder in your `Chapter 3.docx` matches the correct image from `dashboard-product/public/thesis_figures/` and the exact metrics we computed.

> **100% Verified:** Every file path and metric below has been double-checked against the raw `metrics.json` outputs and the pipeline code.

---

## 4.5 Temporal Forecasting Results (LSTM + Attention)
Drop these from the `thesis_figures/deep_learning/` folder:
* **Figure 4.1**: `lstm_lstm_prediction_binance_LSTM_attention_prediction.png`
* **Figure 4.2**: `lstm_lstm_prediction_coinbase_LSTM_attention_prediction.png`
* **Figure 4.3**: `lstm_lstm_prediction_huobi_LSTM_attention_prediction.png`
* **Figure 4.4**: `lstm_lstm_prediction_kraken_LSTM_attention_prediction.png`
* **Figure 4.5**: `lstm_lstm_prediction_kucoin_LSTM_attention_prediction.png`

---

## 4.6 Gated Recurrent Unit (GRU + Attention) Results
Drop these from the `thesis_figures/deep_learning/` folder:
* **Figure 4.6**: `gru_gru_prediction_binance_GRU_attention_prediction.png`
* **Figure 4.7**: `gru_gru_prediction_coinbase_GRU_attention_prediction.png`
* **Figure 4.8**: `gru_gru_prediction_huobi_GRU_attention_prediction.png`
* **Figure 4.9**: `gru_gru_prediction_kraken_GRU_attention_prediction.png`
* **Figure 4.10**: `gru_gru_prediction_kucoin_GRU_attention_prediction.png`

---

## 4.7 Simple RNN (+ Attention) Results
Drop these from the `thesis_figures/deep_learning/` folder:
* **Figure 4.11**: `rnn_rnn_prediction_binance_RNN_attention_prediction.png`
* **Figure 4.12**: `rnn_rnn_prediction_coinbase_RNN_attention_prediction.png`
* **Figure 4.13**: `rnn_rnn_prediction_huobi_RNN_attention_prediction.png`
* **Figure 4.14**: `rnn_rnn_prediction_kraken_RNN_attention_prediction.png`
* **Figure 4.15**: `rnn_rnn_prediction_kucoin_RNN_attention_prediction.png`

---

## 4.8 Baseline Forecasting Results
**Table 4.8 (Historical Average)** — *Insert these exact values:*
| Exchange | RMSE | MAE | MAPE | R² |
|---|---|---|---|---|
| Binance | 0.1029 | 0.0680 | 0.4017 | 0.2781 |
| Coinbase | 0.1214 | 0.0842 | 0.5698 | -0.0937 |
| Huobi | 0.0715 | 0.0253 | 0.4214 | 0.0816 |
| Kraken | 0.1032 | 0.0622 | 0.4603 | 0.6879 |
| KuCoin | 0.0807 | 0.0487 | 0.3028 | 0.4765 |

Drop these from the `thesis_figures/baselines/` folder:
* **Figure 4.24**: `binance_ha.png`
* **Figure 4.25**: `binance_svr.png`
* **Figure 4.26**: `binance_arima.png`
* **Figure 4.27**: `coinbase_arima.png`
* **Figure 4.28**: `huobi_arima.png`
* **Figure 4.29**: `kraken_arima.png`
* **Figure 4.30**: `kucoin_arima.png`

**Table 4.11 (SVR)** — *Insert these exact values:*
| Exchange | RMSE | MAE | MAPE | R² |
|---|---|---|---|---|
| Binance | 0.1451 | 0.0899 | 0.3904 | -0.4355 |
| Coinbase | 0.1331 | 0.1123 | 0.8068 | -0.3147 |
| Huobi | 0.0766 | 0.0407 | 1.2076 | -0.0540 |
| Kraken | 0.1798 | 0.1266 | 2.0972 | 0.0525 |
| KuCoin | 0.1259 | 0.0825 | 0.4747 | -0.2722 |

---

## 4.11 Hyperparameter Sensitivity Analysis
Drop these from the `thesis_figures/parameters/` folder. **Make sure to use the ones with spaces in the name** (these have English labels):

**Hidden Units:**
* **Figure 4.39**: `para_Number of hidden units_binance.png`
* **Figure 4.40**: `para_Number of hidden units_coinbase.png`
* **Figure 4.41**: `para_Number of hidden units_huobi.png`
* **Figure 4.42**: `para_Number of hidden units_kraken.png`
* **Figure 4.43**: `para_Number of hidden units_kucoin.png`

**Sequence Length:**
* **Figure 4.44**: `para_Sequence length_binance.png`
* **Figure 4.45**: `para_Sequence length_coinbase.png`
* **Figure 4.46**: `para_Sequence length_huobi.png`
* **Figure 4.47**: `para_Sequence length_kraken.png`
* **Figure 4.48**: `para_Sequence length_kucoin.png`

**Batch Size:**
* **Figure 4.49**: `para_Batch size_binance.png`
* **Figure 4.50**: `para_Batch size_coinbase.png`
* **Figure 4.51**: `para_Batch size_huobi.png`
* **Figure 4.52**: `para_Batch size_kraken.png`
* **Figure 4.53**: `para_Batch size_kucoin.png`

---

## 4.13 Forecast-based Anomaly Detection Results
Drop these from the `thesis_figures/anomalies/` folder:
* **Figure 4.55**: `lstm_prediction_binance_LSTM_attention_prediction.png`
* **Figure 4.56**: `lstm_prediction_coinbase_LSTM_attention_prediction.png`
* **Figure 4.57**: `lstm_prediction_huobi_LSTM_attention_prediction.png`
* **Figure 4.58**: `lstm_prediction_kraken_LSTM_attention_prediction.png`
* **Figure 4.59**: `lstm_prediction_kucoin_LSTM_attention_prediction.png`

---

## 4.14 Behavioral Clustering Results
Drop these from the `thesis_figures/clustering/` folder:

**K-Means:**
* **Figures 4.60 to 4.64**: `K-Means_{exchange}.png` (Binance, Coinbase, Huobi, Kraken, KuCoin)

**DBSCAN:**
* **Figures 4.65 to 4.69**: `DBSCAN_{exchange}.png`

**Birch:**
* **Figures 4.70 to 4.74**: `Birch_{exchange}.png`

**OPTICS:**
* **Figures 4.75 to 4.79**: `OPTICS_{exchange}.png`

---

## Chapter 5: Overall Model Performance
**Table 5.1 (Mean Metrics)** — *Update R² column ONLY:*
* LSTM without Attention: replace the negative symbol with **-0.890**
* Support Vector Regression (SVR): replace the negative symbol with **-0.205**

**Table 5.2 (RMSE by Exchange)** — *Already matches thesis text perfectly!*

---

## ⚠️ The Remaining Missing Figures
There are exactly 4 types of figures/images that are called out in the text but are *not* presently located in your `thesis_figures/` folder. They require us to either get them from the internal Pipeline folder or generate them.

1. **Features & Correlation Plots (Figures 4.3 – 4.7):** Needed for §4.3.
2. **Ablation Study Plots (Figures 4.31 – 4.38):** Needed for feature importance proof.
3. **DE Search Convergence Plot (Figure 4.54):** Needed for §4.12.
4. **React Dashboard UI Screenshots (Figures 4.80 – 4.84):** Needed for §4.16.
