import os
import shutil

SRC_DIR = "/Users/dhanushree/Desktop/Thesis/dashboard-product/public/thesis_figures"
DEST_DIR = "/Users/dhanushree/Desktop/Thesis/FINAL_THESIS_FIGURES"

mappings = {
    # 4.3 Feature Analysis Results
    "Figure_4.3_Binance_Correlation": "features/binance_10.png",
    "Figure_4.4_Coinbase_Correlation": "features/coinbase_10.png",
    "Figure_4.5_Huobi_Correlation": "features/huobi_10.png",
    "Figure_4.6_Kraken_Correlation": "features/kraken_10.png",
    "Figure_4.7_KuCoin_Correlation": "features/kucoin_10.png",

    # 4.5 LSTM-Attention
    "Figure_4.1_LSTM_Binance": "deep_learning/lstm_lstm_prediction_binance_LSTM_attention_prediction.png",
    "Figure_4.2_LSTM_Coinbase": "deep_learning/lstm_lstm_prediction_coinbase_LSTM_attention_prediction.png",
    "Figure_4.3_LSTM_Huobi": "deep_learning/lstm_lstm_prediction_huobi_LSTM_attention_prediction.png",
    "Figure_4.4_LSTM_Kraken": "deep_learning/lstm_lstm_prediction_kraken_LSTM_attention_prediction.png",
    "Figure_4.5_LSTM_KuCoin": "deep_learning/lstm_lstm_prediction_kucoin_LSTM_attention_prediction.png",

    # 4.6 GRU-Attention
    "Figure_4.6_GRU_Binance": "deep_learning/gru_gru_prediction_binance_GRU_attention_prediction.png",
    "Figure_4.7_GRU_Coinbase": "deep_learning/gru_gru_prediction_coinbase_GRU_attention_prediction.png",
    "Figure_4.8_GRU_Huobi": "deep_learning/gru_gru_prediction_huobi_GRU_attention_prediction.png",
    "Figure_4.9_GRU_Kraken": "deep_learning/gru_gru_prediction_kraken_GRU_attention_prediction.png",
    "Figure_4.10_GRU_KuCoin": "deep_learning/gru_gru_prediction_kucoin_GRU_attention_prediction.png",

    # 4.7 RNN-Attention
    "Figure_4.11_RNN_Binance": "deep_learning/rnn_rnn_prediction_binance_RNN_attention_prediction.png",
    "Figure_4.12_RNN_Coinbase": "deep_learning/rnn_rnn_prediction_coinbase_RNN_attention_prediction.png",
    "Figure_4.13_RNN_Huobi": "deep_learning/rnn_rnn_prediction_huobi_RNN_attention_prediction.png",
    "Figure_4.14_RNN_Kraken": "deep_learning/rnn_rnn_prediction_kraken_RNN_attention_prediction.png",
    "Figure_4.15_RNN_KuCoin": "deep_learning/rnn_rnn_prediction_kucoin_RNN_attention_prediction.png",

    # 4.8 Baselines
    "Figure_4.24_HistoricalAverage_Binance": "baselines/binance_ha.png",
    "Figure_4.25_SVR_Binance": "baselines/binance_svr.png",
    "Figure_4.26_ARIMA_Binance": "baselines/binance_arima.png",
    "Figure_4.27_ARIMA_Coinbase": "baselines/coinbase_arima.png",
    "Figure_4.28_ARIMA_Huobi": "baselines/huobi_arima.png",
    "Figure_4.29_ARIMA_Kraken": "baselines/kraken_arima.png",
    "Figure_4.30_ARIMA_KuCoin": "baselines/kucoin_arima.png",

    # 4.10 Feature Representation Ablation
    "Figure_4.31_Ablation_Binance": "ablation/binance_ablation.png",
    "Figure_4.32_Ablation_Coinbase": "ablation/coinbase_ablation.png",
    "Figure_4.33_Ablation_Huobi": "ablation/huobi_ablation.png",
    "Figure_4.34_Ablation_Kraken": "ablation/kraken_ablation.png",
    "Figure_4.35_Ablation_KuCoin": "ablation/kucoin_ablation.png",

    # 4.11 Parameters
    "Figure_4.39_Units_Binance": "parameters/para_Number of hidden units_binance.png",
    "Figure_4.40_Units_Coinbase": "parameters/para_Number of hidden units_coinbase.png",
    "Figure_4.41_Units_Huobi": "parameters/para_Number of hidden units_huobi.png",
    "Figure_4.42_Units_Kraken": "parameters/para_Number of hidden units_kraken.png",
    "Figure_4.43_Units_KuCoin": "parameters/para_Number of hidden units_kucoin.png",
    
    "Figure_4.44_SeqLen_Binance": "parameters/para_Sequence length_binance.png",
    "Figure_4.45_SeqLen_Coinbase": "parameters/para_Sequence length_coinbase.png",
    "Figure_4.46_SeqLen_Huobi": "parameters/para_Sequence length_huobi.png",
    "Figure_4.47_SeqLen_Kraken": "parameters/para_Sequence length_kraken.png",
    "Figure_4.48_SeqLen_KuCoin": "parameters/para_Sequence length_kucoin.png",
    
    "Figure_4.49_Batch_Binance": "parameters/para_Batch size_binance.png",
    "Figure_4.50_Batch_Coinbase": "parameters/para_Batch size_coinbase.png",
    "Figure_4.51_Batch_Huobi": "parameters/para_Batch size_huobi.png",
    "Figure_4.52_Batch_Kraken": "parameters/para_Batch size_kraken.png",
    "Figure_4.53_Batch_KuCoin": "parameters/para_Batch size_kucoin.png",

    # 4.12 DE Optimization
    "Figure_4.54_DE_Convergence": "parameters/de_convergence.png",

    # 4.13 Anomalies
    "Figure_4.55_Anomalies_Binance": "anomalies/lstm_prediction_binance_LSTM_attention_prediction.png",
    "Figure_4.56_Anomalies_Coinbase": "anomalies/lstm_prediction_coinbase_LSTM_attention_prediction.png",
    "Figure_4.57_Anomalies_Huobi": "anomalies/lstm_prediction_huobi_LSTM_attention_prediction.png",
    "Figure_4.58_Anomalies_Kraken": "anomalies/lstm_prediction_kraken_LSTM_attention_prediction.png",
    "Figure_4.59_Anomalies_KuCoin": "anomalies/lstm_prediction_kucoin_LSTM_attention_prediction.png",

    # 4.14 Clustering
    "Figure_4.60_KMeans_Binance": "clustering/K-Means_binance.png",
    "Figure_4.61_KMeans_Coinbase": "clustering/K-Means_coinbase.png",
    "Figure_4.62_KMeans_Huobi": "clustering/K-Means_huobi.png",
    "Figure_4.63_KMeans_Kraken": "clustering/K-Means_kraken.png",
    "Figure_4.64_KMeans_KuCoin": "clustering/K-Means_kucoin.png",
    
    "Figure_4.65_DBSCAN_Binance": "clustering/DBSCAN_binance.png",
    "Figure_4.66_DBSCAN_Coinbase": "clustering/DBSCAN_coinbase.png",
    "Figure_4.67_DBSCAN_Huobi": "clustering/DBSCAN_huobi.png",
    "Figure_4.68_DBSCAN_Kraken": "clustering/DBSCAN_kraken.png",
    "Figure_4.69_DBSCAN_KuCoin": "clustering/DBSCAN_kucoin.png",
    
    "Figure_4.70_Birch_Binance": "clustering/Birch_binance.png",
    "Figure_4.71_Birch_Coinbase": "clustering/Birch_coinbase.png",
    "Figure_4.72_Birch_Huobi": "clustering/Birch_huobi.png",
    "Figure_4.73_Birch_Kraken": "clustering/Birch_kraken.png",
    "Figure_4.74_Birch_KuCoin": "clustering/Birch_kucoin.png",
    
    "Figure_4.75_OPTICS_Binance": "clustering/OPTICS_binance.png",
    "Figure_4.76_OPTICS_Coinbase": "clustering/OPTICS_coinbase.png",
    "Figure_4.77_OPTICS_Huobi": "clustering/OPTICS_huobi.png",
    "Figure_4.78_OPTICS_Kraken": "clustering/OPTICS_kraken.png",
    "Figure_4.79_OPTICS_KuCoin": "clustering/OPTICS_kucoin.png"
}

def create_consolidated_folder():
    if os.path.exists(DEST_DIR):
        shutil.rmtree(DEST_DIR)
    os.makedirs(DEST_DIR)

    copied = 0
    missing = []
    
    for pretty_name, relative_path in mappings.items():
        src_path = os.path.join(SRC_DIR, relative_path)
        dest_path = os.path.join(DEST_DIR, f"{pretty_name}.png")
        
        if os.path.exists(src_path):
            shutil.copy2(src_path, dest_path)
            copied += 1
        else:
            missing.append(relative_path)
            
    print(f"Successfully copied {copied} figures.")
    if missing:
        print("Missing files:", missing)

if __name__ == "__main__":
    create_consolidated_folder()
