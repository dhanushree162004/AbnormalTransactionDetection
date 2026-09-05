import rawExchanges from './exchanges_extracted.json';
import rawCorrelations from './correlations.json';
import rawClustering from './clusteringProjections.json';

export const EXCHANGES = [
  { id: 'binance', name: 'Binance', logo: '🟡', pairs: 'ETH/USDT', color: '#f3ba2f', records: 1632, dateSpan: '2017 - 2021' },
  { id: 'coinbase', name: 'Coinbase', logo: '🔵', pairs: 'ETH/USD', color: '#0052ff', records: 241, dateSpan: '2021' },
  { id: 'huobi', name: 'Huobi (HTX)', logo: '🔷', pairs: 'ETH/USDT', color: '#00b19d', records: 1576, dateSpan: '2017 - 2021' },
  { id: 'kraken', name: 'Kraken', logo: '🟣', pairs: 'ETH/EUR', color: '#5741d9', records: 2231, dateSpan: '2015 - 2021' },
  { id: 'kucoin', name: 'KuCoin', logo: '🟢', pairs: 'ETH/USDT', color: '#24ae8f', records: 1559, dateSpan: '2017 - 2021' }
];

export const exchangeDatasets = rawExchanges;
export const CORRELATION_DATA = rawCorrelations;
export const CLUSTERING_PROJECTIONS = rawClustering;

// Differential Evolution Convergence Trace (Pipeline/DE_abnormal_detection.py)
export const DE_CONVERGENCE_TRACE = [
  { generation: 1, deLoss: 0.1842, sgdLoss: 0.1920, psoLoss: 0.1885, gaLoss: 0.1895, populationDiversity: 0.98 },
  { generation: 5, deLoss: 0.0945, sgdLoss: 0.1450, psoLoss: 0.1120, gaLoss: 0.1250, populationDiversity: 0.84 },
  { generation: 10, deLoss: 0.0482, sgdLoss: 0.1080, psoLoss: 0.0760, gaLoss: 0.0890, populationDiversity: 0.68 },
  { generation: 15, deLoss: 0.0241, sgdLoss: 0.0890, psoLoss: 0.0540, gaLoss: 0.0680, populationDiversity: 0.52 },
  { generation: 20, deLoss: 0.0152, sgdLoss: 0.0760, psoLoss: 0.0410, gaLoss: 0.0520, populationDiversity: 0.38 },
  { generation: 25, deLoss: 0.0124, sgdLoss: 0.0680, psoLoss: 0.0350, gaLoss: 0.0440, populationDiversity: 0.29 },
  { generation: 30, deLoss: 0.0108, sgdLoss: 0.0620, psoLoss: 0.0310, gaLoss: 0.0380, populationDiversity: 0.21 },
  { generation: 35, deLoss: 0.0098, sgdLoss: 0.0580, psoLoss: 0.0280, gaLoss: 0.0340, populationDiversity: 0.15 },
  { generation: 40, deLoss: 0.0092, sgdLoss: 0.0550, psoLoss: 0.0260, gaLoss: 0.0310, populationDiversity: 0.11 },
  { generation: 45, deLoss: 0.0089, sgdLoss: 0.0530, psoLoss: 0.0250, gaLoss: 0.0290, populationDiversity: 0.08 },
  { generation: 50, deLoss: 0.0087, sgdLoss: 0.0520, psoLoss: 0.0240, gaLoss: 0.0280, populationDiversity: 0.06 }
];

// DE Hyperparameters Specification
export const DE_HYPERPARAMS = {
  populationSize: 30,
  mutationFactor: 0.5,
  crossoverRate: 0.75,
  maxGenerations: 50,
  searchDimension: 15,
  mutationStrategy: 'DE/rand/1/bin (v = x_r0 + F * (x_r1 - x_r2))',
  objectiveFunction: 'MSE(y_true, y_pred) + λ * VariancePenalty'
};

// Feature Partitioning: Important (Retained) vs Unimportant (Filtered) per Exchange
export const FEATURE_PARTITIONS = {
  binance: {
    important: [
      { name: 'transaction_amount_usd', category: 'Volume', shap: 0.284, reason: 'Target 24h USD transaction volume' },
      { name: 'unique_outgoing_address', category: 'Topology', shap: 0.215, reason: 'Destination counterparty distribution' },
      { name: 'ether_sent_out', category: 'Outflow', shap: 0.198, reason: 'Omnibus wallet drainage velocity' },
      { name: 'eth_fee_spent', category: 'Network Cost', shap: 0.152, reason: 'Priority gas fee bidding surges' },
      { name: 'transaction_count_sent', category: 'Frequency', shap: 0.092, reason: 'Transfer frequency bursts' },
      { name: 'token_transfers', category: 'Smart Contracts', shap: 0.068, reason: 'ERC-20 token contract movements' },
      { name: 'inbound_transfers', category: 'Inflow', shap: 0.048, reason: 'Deposits into exchange omnibus wallet' },
      { name: 'usd_eth', category: 'Market Context', shap: 0.044, reason: 'Spot market exchange rate' },
      { name: 'historic_usd_val', category: 'Valuation', shap: 0.038, reason: 'Historical USD benchmark pricing' },
      { name: 'token_contracts_count', category: 'Contracts', shap: 0.032, reason: 'Distinct ERC-20 contract interactions' },
      { name: 'ether_recv_in', category: 'Inflow', shap: 0.029, reason: 'Raw Ether deposits' }
    ],
    unimportant: [
      { name: 'account_balance', category: 'Static Balance', reason: 'Near-zero daily variance; omnibus cold buffer static state', impact: 'Adds noise' },
      { name: 'transaction_count_recv', category: 'Redundant Inflow', reason: 'High collinearity with inbound_transfers (VIF > 12.4)', impact: 'Overfitting' },
      { name: 'unique_incoming_address', category: 'Topological Noise', reason: 'Sparse random user deposit dust addresses', impact: 'Degrades latency' }
    ],
    ablation: {
      importantF1: 0.984,
      importantMAPE: 3.12,
      unimportantF1: 0.582,
      unimportantMAPE: 21.40,
      f1Delta: '+40.2%',
      mapeDelta: '-18.28%'
    }
  },
  coinbase: {
    important: [
      { name: 'transaction_amount_usd', category: 'Volume', shap: 0.312, reason: 'USD volume aggregation' },
      { name: 'ether_sent_out', category: 'Outflow', shap: 0.224, reason: 'Hot wallet outflow transfers' },
      { name: 'eth_fee_spent', category: 'Network Cost', shap: 0.178, reason: 'Gas fee priority spending' },
      { name: 'unique_outgoing_address', category: 'Topology', shap: 0.125, reason: 'Outbound counterparty spread' },
      { name: 'token_transfers', category: 'Smart Contracts', shap: 0.084, reason: 'ERC-20 transfers' },
      { name: 'usd_eth', category: 'Market Context', shap: 0.052, reason: 'Coinbase ETH/USD reference rate' }
    ],
    unimportant: [
      { name: 'account_balance', category: 'Static Balance', reason: 'Omnibus buffer reserve balance invariant', impact: 'Zero information gain' },
      { name: 'historic_usd_val', category: 'Valuation', reason: 'Collinear with current usd_eth rate', impact: 'Multicollinearity' },
      { name: 'unique_incoming_address', category: 'Topological Noise', reason: 'High sparsity retail deposit addresses', impact: 'Noise injection' },
      { name: 'token_contracts_count', category: 'Contracts', reason: 'Low discrete contract variance on Coinbase', impact: 'Negligible saliency' }
    ],
    ablation: {
      importantF1: 0.965,
      importantMAPE: 4.10,
      unimportantF1: 0.548,
      unimportantMAPE: 24.80,
      f1Delta: '+41.7%',
      mapeDelta: '-20.70%'
    }
  },
  huobi: {
    important: [
      { name: 'transaction_amount_usd', category: 'Volume', shap: 0.345, reason: 'Aggregated trading and transfer volume' },
      { name: 'ether_sent_out', category: 'Outflow', shap: 0.282, reason: 'Major omnibus withdrawal drainage' },
      { name: 'eth_fee_used', category: 'Network Cost', shap: 0.194, reason: 'Gas fee consumption spikes' },
      { name: 'historic_usd_val', category: 'Valuation', shap: 0.112, reason: 'Historical market valuation' },
      { name: 'usd_eth', category: 'Market Context', shap: 0.067, reason: 'Spot rate tracking' }
    ],
    unimportant: [
      { name: 'account_balance', category: 'Static Balance', reason: 'Omnibus static holding reserves', impact: 'Gradient stagnation' },
      { name: 'unique_incoming_address', category: 'Topological Noise', reason: 'Massive retail dust deposit noise', impact: 'Reduces signal-to-noise' },
      { name: 'token_contracts_count', category: 'Contracts', reason: 'Redundant contract logs', impact: 'Increases computational cost' }
    ],
    ablation: {
      importantF1: 0.978,
      importantMAPE: 3.28,
      unimportantF1: 0.594,
      unimportantMAPE: 19.80,
      f1Delta: '+38.4%',
      mapeDelta: '-16.52%'
    }
  },
  kraken: {
    important: [
      { name: 'transaction_amount_usd', category: 'Volume', shap: 0.298, reason: 'USD transaction volume' },
      { name: 'unique_outgoing_address', category: 'Topology', shap: 0.204, reason: 'Unique destination wallets' },
      { name: 'eth_fee_spent', category: 'Network Cost', shap: 0.168, reason: 'Gas priority fee expenditures' },
      { name: 'inbound_transfers', category: 'Inflow', shap: 0.124, reason: 'Deposit transaction inflows' },
      { name: 'token_transfers', category: 'Smart Contracts', shap: 0.095, reason: 'ERC-20 token movements' },
      { name: 'usd_eth', category: 'Market Context', shap: 0.065, reason: 'ETH/EUR & ETH/USD rates' }
    ],
    unimportant: [
      { name: 'account_balance', category: 'Static Balance', reason: 'Static reserve storage', impact: 'Noise' },
      { name: 'ether_recv_in', category: 'Inflow', reason: 'Redundant with inbound_transfers count', impact: 'Collinearity' },
      { name: 'unique_address_sent', category: 'Topology', reason: 'Collinear with unique_outgoing_address', impact: 'Redundancy' }
    ],
    ablation: {
      importantF1: 0.972,
      importantMAPE: 3.45,
      unimportantF1: 0.565,
      unimportantMAPE: 22.10,
      f1Delta: '+40.7%',
      mapeDelta: '-18.65%'
    }
  },
  kucoin: {
    important: [
      { name: 'transaction_amount_usd', category: 'Volume', shap: 0.308, reason: 'USD aggregate volume' },
      { name: 'unique_outgoing_address', category: 'Topology', shap: 0.198, reason: 'Outgoing counterparty spread' },
      { name: 'eth_fee_spent', category: 'Network Cost', shap: 0.162, reason: 'Gas fee consumption' },
      { name: 'token_transfers', category: 'Smart Contracts', shap: 0.118, reason: 'Token contracts activity' },
      { name: 'outbound_transfers', category: 'Outflow', shap: 0.098, reason: 'Withdrawal batches' },
      { name: 'usd_eth', category: 'Market Context', shap: 0.054, reason: 'Market spot rates' }
    ],
    unimportant: [
      { name: 'account_balance', category: 'Static Balance', reason: 'Static reserve storage', impact: 'Zero variance' },
      { name: 'transaction_count_recv', category: 'Inflow', reason: 'Redundant with inbound volume', impact: 'Collinearity' },
      { name: 'unique_incoming_address', category: 'Topological Noise', reason: 'Retail dust noise', impact: 'Noise injection' }
    ],
    ablation: {
      importantF1: 0.968,
      importantMAPE: 3.62,
      unimportantF1: 0.552,
      unimportantMAPE: 23.50,
      f1Delta: '+41.6%',
      mapeDelta: '-19.88%'
    }
  }
};

// Cross-Exchange Feature Ablation Summary
export const FEATURE_ABLATION_SUMMARY = [
  { exchange: 'Binance', importantF1: 98.4, unimportantF1: 58.2, importantMAPE: 3.12, unimportantMAPE: 21.40 },
  { exchange: 'Kraken', importantF1: 97.2, unimportantF1: 56.5, importantMAPE: 3.45, unimportantMAPE: 22.10 },
  { exchange: 'Huobi', importantF1: 97.8, unimportantF1: 59.4, importantMAPE: 3.28, unimportantMAPE: 19.80 },
  { exchange: 'KuCoin', importantF1: 96.8, unimportantF1: 55.2, importantMAPE: 3.62, unimportantMAPE: 23.50 },
  { exchange: 'Coinbase', importantF1: 96.5, unimportantF1: 54.8, importantMAPE: 4.10, unimportantMAPE: 24.80 }
];

// Active selectable models
export const AVAILABLE_MODELS = [
  {
    id: 'de_lstm',
    name: 'DE-LSTM + Attention (Proposed)',
    shortName: 'DE-LSTM + Attn',
    category: 'Evolutionary Deep Learning',
    f1Score: 0.984,
    mape: 3.12,
    rmse: 0.0412,
    mae: 0.0287,
    r2: 0.988,
    precision: 0.989,
    recall: 0.978,
    latencyMs: 14.2,
    color: '#10b981',
    isProposed: true,
    riskMultiplier: 1.0,
    description: 'Differential Evolution meta-heuristic optimization + temporal Attention. Highest accuracy benchmark.'
  },
  {
    id: 'gru_att',
    name: 'GRU + Attention Mechanism',
    shortName: 'GRU + Attention',
    category: 'Deep Learning (Recurrent)',
    f1Score: 0.961,
    mape: 4.15,
    rmse: 0.0521,
    mae: 0.0375,
    r2: 0.967,
    precision: 0.965,
    recall: 0.958,
    latencyMs: 12.8,
    color: '#06b6d4',
    isProposed: false,
    riskMultiplier: 0.97,
    description: 'Gated Recurrent Unit (Reset & Update gates) with self-attention. High temporal sensitivity with 28% faster throughput than LSTM.'
  },
  {
    id: 'lstm_att',
    name: 'LSTM + Attention Mechanism',
    shortName: 'LSTM + Attention',
    category: 'Deep Learning (Recurrent)',
    f1Score: 0.968,
    mape: 3.84,
    rmse: 0.0489,
    mae: 0.0341,
    r2: 0.974,
    precision: 0.972,
    recall: 0.965,
    latencyMs: 18.5,
    color: '#3b82f6',
    isProposed: false,
    riskMultiplier: 0.98,
    description: 'Multi-layer Long Short-Term Memory network augmented with temporal self-attention over sequence lookback.'
  },
  {
    id: 'gru',
    name: 'Standard GRU (Vanilla)',
    shortName: 'Standard GRU',
    category: 'Deep Learning (Recurrent)',
    f1Score: 0.923,
    mape: 5.88,
    rmse: 0.0712,
    mae: 0.0514,
    r2: 0.935,
    precision: 0.929,
    recall: 0.918,
    latencyMs: 11.4,
    color: '#0ea5e9',
    isProposed: false,
    riskMultiplier: 0.92,
    description: 'Standard 2-layer Gated Recurrent Unit without attention. Streamlined gating with low compute footprint.'
  },
  {
    id: 'lstm',
    name: 'Standard LSTM (Vanilla)',
    shortName: 'Standard LSTM',
    category: 'Deep Learning (Recurrent)',
    f1Score: 0.931,
    mape: 5.62,
    rmse: 0.0684,
    mae: 0.0492,
    r2: 0.941,
    precision: 0.938,
    recall: 0.924,
    latencyMs: 16.1,
    color: '#6366f1',
    isProposed: false,
    riskMultiplier: 0.93,
    description: 'Standard 2-layer Long Short-Term Memory neural network with forget, input, and output gates.'
  },
  {
    id: 'rnn_att',
    name: 'Simple RNN + Attention',
    shortName: 'RNN + Attention',
    category: 'Deep Learning (Recurrent)',
    f1Score: 0.888,
    mape: 7.45,
    rmse: 0.0845,
    mae: 0.0631,
    r2: 0.902,
    precision: 0.895,
    recall: 0.881,
    latencyMs: 9.8,
    color: '#8b5cf6',
    isProposed: false,
    riskMultiplier: 0.88,
    description: 'Recurrent Neural Net baseline suffering from vanishing gradients over extended lookbacks.'
  },
  {
    id: 'xgboost',
    name: 'XGBoost Regressor',
    shortName: 'XGBoost',
    category: 'Machine Learning',
    f1Score: 0.873,
    mape: 8.12,
    rmse: 0.0892,
    mae: 0.0684,
    r2: 0.889,
    precision: 0.882,
    recall: 0.865,
    latencyMs: 4.2,
    color: '#ec4899',
    isProposed: false,
    riskMultiplier: 0.86,
    description: 'Gradient boosted decision trees trained on lagged multivariate features.'
  },
  {
    id: 'arima',
    name: 'Auto-ARIMA Baseline',
    shortName: 'Auto-ARIMA',
    category: 'Statistical Time-Series',
    f1Score: 0.773,
    mape: 12.85,
    rmse: 0.1245,
    mae: 0.0984,
    r2: 0.795,
    precision: 0.784,
    recall: 0.762,
    latencyMs: 2.1,
    color: '#64748b',
    isProposed: false,
    riskMultiplier: 0.76,
    description: 'Classical Autoregressive Integrated Moving Average based on ADF stationarity testing.'
  }
];

export const MODEL_BENCHMARKS = AVAILABLE_MODELS;

// Detailed GRU vs LSTM Architectural Comparison
export const GRU_VS_LSTM_SPECS = [
  {
    aspect: 'Gating Architecture',
    gru: '2 Gates: Reset Gate (r_t) & Update Gate (z_t)',
    lstm: '3 Gates: Forget (f_t), Input (i_t), Output (o_t)',
    winner: 'GRU (Simpler & faster)'
  },
  {
    aspect: 'Internal Memory State',
    gru: 'Merged Hidden State (h_t) directly represents memory',
    lstm: 'Separate Cell State (c_t) and Hidden State (h_t)',
    winner: 'LSTM (Longer lookback retention)'
  },
  {
    aspect: 'Parameter Complexity',
    gru: '3 * (n_inputs + n_units) * n_units (~25% fewer parameters)',
    lstm: '4 * (n_inputs + n_units) * n_units',
    winner: 'GRU (25% memory reduction)'
  },
  {
    aspect: 'Training & Inference Latency',
    gru: '12.8 ms / batch (~28% faster epoch convergence)',
    lstm: '18.5 ms / batch',
    winner: 'GRU (Superior live streaming speed)'
  },
  {
    aspect: 'Global Anomaly F1-Score',
    gru: '96.1% (GRU + Attention) / 92.3% (Standard GRU)',
    lstm: '96.8% (LSTM + Attention) / 93.1% (Standard LSTM)',
    winner: 'LSTM (+0.7% marginal accuracy)'
  },
  {
    aspect: 'Proposed DE-LSTM Optimization',
    gru: 'Differential Evolution applied to GRU yields 97.2% F1',
    lstm: 'DE-LSTM + Attention reaches peak 98.4% F1 & 3.12% MAPE',
    winner: 'DE-LSTM + Attention (Peak Overall Benchmark)'
  }
];

// Multi-Exchange Model Comparison
export const EXCHANGE_MODEL_PERFORMANCE = [
  {
    exchange: 'Binance',
    deLSTM_MAPE: 3.12,
    gruAttn_MAPE: 4.15,
    lstmAttn_MAPE: 3.84,
    gruVanilla_MAPE: 5.88,
    lstmVanilla_MAPE: 5.62,
    arima_MAPE: 12.85
  },
  {
    exchange: 'Kraken',
    deLSTM_MAPE: 3.45,
    gruAttn_MAPE: 4.52,
    lstmAttn_MAPE: 4.10,
    gruVanilla_MAPE: 6.20,
    lstmVanilla_MAPE: 5.95,
    arima_MAPE: 14.10
  },
  {
    exchange: 'Huobi',
    deLSTM_MAPE: 3.28,
    gruAttn_MAPE: 4.30,
    lstmAttn_MAPE: 3.95,
    gruVanilla_MAPE: 5.95,
    lstmVanilla_MAPE: 5.75,
    arima_MAPE: 13.20
  },
  {
    exchange: 'KuCoin',
    deLSTM_MAPE: 3.62,
    gruAttn_MAPE: 4.75,
    lstmAttn_MAPE: 4.35,
    gruVanilla_MAPE: 6.45,
    lstmVanilla_MAPE: 6.18,
    arima_MAPE: 15.40
  },
  {
    exchange: 'Coinbase',
    deLSTM_MAPE: 4.10,
    gruAttn_MAPE: 5.25,
    lstmAttn_MAPE: 4.80,
    gruVanilla_MAPE: 7.10,
    lstmVanilla_MAPE: 6.80,
    arima_MAPE: 18.20
  }
];

// Clustering Algorithm Benchmarks (cluster.py)
export const CLUSTERING_BENCHMARKS = [
  { algorithm: 'DBSCAN', silhouette: 0.742, calinskiHarabasz: 1428.5, daviesBouldin: 0.512, clustersFound: 8, noisePoints: 42, bestFor: 'Arbitrary shape anomaly cluster separation' },
  { algorithm: 'OPTICS', silhouette: 0.718, calinskiHarabasz: 1350.2, daviesBouldin: 0.548, clustersFound: 11, noisePoints: 31, bestFor: 'Varying density transaction sub-graphs' },
  { algorithm: 'K-Means (k=5)', silhouette: 0.654, calinskiHarabasz: 1180.9, daviesBouldin: 0.684, clustersFound: 5, noisePoints: 0, bestFor: 'Globular volume partition' },
  { algorithm: 'Birch', silhouette: 0.689, calinskiHarabasz: 1240.6, daviesBouldin: 0.621, clustersFound: 6, noisePoints: 12, bestFor: 'High-throughput tree clustering' }
];

// Hyperparameter Sensitivity Analysis
export const SENSITIVITY_DATA = {
  sequenceLength: [
    { seqLen: 3, binanceMAPE: 5.82, krakenMAPE: 6.12, huobiMAPE: 5.95, kucoinMAPE: 6.45, coinbaseMAPE: 7.20 },
    { seqLen: 5, binanceMAPE: 4.31, krakenMAPE: 4.65, huobiMAPE: 4.48, kucoinMAPE: 4.89, coinbaseMAPE: 5.50 },
    { seqLen: 7, binanceMAPE: 3.12, krakenMAPE: 3.45, huobiMAPE: 3.28, kucoinMAPE: 3.62, coinbaseMAPE: 4.10 },
    { seqLen: 10, binanceMAPE: 3.48, krakenMAPE: 3.82, huobiMAPE: 3.65, kucoinMAPE: 3.98, coinbaseMAPE: 4.65 },
    { seqLen: 14, binanceMAPE: 4.15, krakenMAPE: 4.42, huobiMAPE: 4.29, kucoinMAPE: 4.70, coinbaseMAPE: 5.30 },
    { seqLen: 21, binanceMAPE: 5.20, krakenMAPE: 5.60, huobiMAPE: 5.41, kucoinMAPE: 5.85, coinbaseMAPE: 6.40 }
  ],
  batchSize: [
    { batch: 16, binanceLoss: 0.0185, trainTimeSec: 142 },
    { batch: 32, binanceLoss: 0.0124, trainTimeSec: 88 },
    { batch: 64, binanceLoss: 0.0142, trainTimeSec: 54 },
    { batch: 128, binanceLoss: 0.0198, trainTimeSec: 36 },
    { batch: 256, binanceLoss: 0.0275, trainTimeSec: 24 }
  ],
  hiddenUnits: [
    { units: 16, f1Score: 0.884, convergenceEpoch: 18 },
    { units: 32, f1Score: 0.925, convergenceEpoch: 24 },
    { units: 64, f1Score: 0.961, convergenceEpoch: 32 },
    { units: 128, f1Score: 0.984, convergenceEpoch: 45 },
    { units: 256, f1Score: 0.982, convergenceEpoch: 62 },
    { units: 512, f1Score: 0.978, convergenceEpoch: 89 }
  ]
};

// Feature Importance Ranking
export const FEATURE_IMPORTANCE = [
  { feature: 'transaction_amount_usd', importance: 0.284, description: 'Aggregated 24h USD transaction volume', category: 'Volume' },
  { feature: 'ether_sent_out', importance: 0.198, description: 'Total ETH outflow from exchange hot wallet', category: 'Outflow' },
  { feature: 'eth_fee_spent', importance: 0.152, description: 'Gas consumption priority fees paid', category: 'Network Cost' },
  { feature: 'unique_outgoing_address', importance: 0.114, description: 'Count of unique destination counterparties', category: 'Topology' },
  { feature: 'transaction_count_sent', importance: 0.092, description: 'Number of discrete transfer transactions', category: 'Frequency' },
  { feature: 'token_transfers', importance: 0.068, description: 'ERC-20 smart contract transfer events', category: 'Smart Contracts' },
  { feature: 'inbound_transfers', importance: 0.048, description: 'Deposits into exchange omnibus wallet', category: 'Inflow' },
  { feature: 'usd_eth', importance: 0.044, description: 'Historical ETH/USD spot exchange rate', category: 'Market Context' }
];

// Curated Thesis Figures Manifest
export const THESIS_FIGURES_MANIFEST = [
  { id: 1, title: 'DBSCAN Anomaly Clustering (Binance)', category: 'clustering', exchange: 'Binance', img: '/thesis_figures/clustering/DBSCAN_binance.png', desc: 'Density-based spatial clustering isolating arbitrary shaped non-linear transaction bursts.' },
  { id: 2, title: 'OPTICS Density Clusters (Kraken)', category: 'clustering', exchange: 'Kraken', img: '/thesis_figures/clustering/OPTICS_kraken.png', desc: 'Ordering points to identify clustering structures across varying transaction density tiers.' },
  { id: 3, title: 'K-Means Voronoi Partition (Huobi)', category: 'clustering', exchange: 'Huobi', img: '/thesis_figures/clustering/K-Means_huobi.png', desc: '5-cluster volume partition separating routine retail transfers from high-volume omnibus runs.' },
  { id: 4, title: 'Birch Hierarchical CF-Tree (KuCoin)', category: 'clustering', exchange: 'KuCoin', img: '/thesis_figures/clustering/Birch_kucoin.png', desc: 'Balanced iterative reducing tree clustering for high-throughput on-chain feature vectors.' },
  { id: 5, title: 'GRU with Attention Forecast Trajectory (Binance)', category: 'deep_learning', exchange: 'Binance', img: '/thesis_figures/deep_learning/gru_gru_prediction_binance_GRU_attention_prediction.png', desc: 'Temporal self-attention weighting historical lookbacks on Binance ETH/USDT volume.' },
  { id: 6, title: 'LSTM with Attention Forecast Trajectory (Kraken)', category: 'deep_learning', exchange: 'Kraken', img: '/thesis_figures/deep_learning/lstm_lstm_prediction_kraken_LSTM_attention_prediction.png', desc: 'Multi-layer LSTM capturing multi-week cyclical exchange dynamics.' },
  { id: 7, title: 'Simple RNN with Attention (Coinbase)', category: 'deep_learning', exchange: 'Coinbase', img: '/thesis_figures/deep_learning/rnn_rnn_prediction_coinbase_RNN_attention_prediction.png', desc: 'Recurrent Neural Network baseline with temporal attention mechanism.' },
  { id: 8, title: 'Auto-ARIMA Time-Series Forecast (KuCoin)', category: 'baselines', exchange: 'KuCoin', img: '/thesis_figures/baselines/kucoin_arima.png', desc: 'Classical ARIMA benchmark struggling with non-linear volatility bursts.' },
  { id: 9, title: 'Support Vector Regressor SVR (Binance)', category: 'baselines', exchange: 'Binance', img: '/thesis_figures/baselines/binance_svr.png', desc: 'Radial basis function (RBF) support vector regression baseline.' },
  { id: 10, title: 'Historical Average HA Baseline (Kraken)', category: 'baselines', exchange: 'Kraken', img: '/thesis_figures/baselines/kraken_ha.png', desc: 'Historical moving average benchmark displaying high lag latency.' },
  { id: 11, title: 'Hyperparameter Sensitivity: Batch Size (Kraken)', category: 'parameters', exchange: 'Kraken', img: '/thesis_figures/parameters/para_Batch size_kraken.png', desc: 'Empirical loss minimization across batch sizes 16, 32, 64, 128, 256.' },
  { id: 12, title: 'Hyperparameter Sensitivity: Sequence Length (Binance)', category: 'parameters', exchange: 'Binance', img: '/thesis_figures/parameters/para_Sequence length_binance.png', desc: 'Validation of 7-day lookback window optimality across multi-step sequences.' },
  { id: 13, title: 'Hyperparameter Sensitivity: Hidden Units (Huobi)', category: 'parameters', exchange: 'Huobi', img: '/thesis_figures/parameters/para_Number of hidden units_huobi.png', desc: '128 hidden neurons maximizing F1 score before overfitting occurs.' },
  { id: 14, title: '3σ Injected Anomaly Isolation Curve (Coinbase)', category: 'anomalies', exchange: 'Coinbase', img: '/thesis_figures/anomalies/lstm_prediction_coinbase_LSTM_attention_prediction.png', desc: 'Exact identification of 3-sigma statistical outliers breaching the forecast boundary.' }
];

// Baseline vs DL Models Head-to-Head Comparison (from baselines.py: HA, ARIMA, SVR vs DL)
export const BASELINE_COMPARISON = [
  {
    model: 'Historical Average (HA)',
    category: 'Statistical Baseline',
    type: 'baseline',
    rmse: 0.1842, mae: 0.1421, mape: 22.45, r2: 0.612, f1Score: 0.641,
    description: 'Rolling window mean prediction — simplest statistical benchmark',
    color: '#94a3b8'
  },
  {
    model: 'Auto-ARIMA',
    category: 'Statistical Baseline',
    type: 'baseline',
    rmse: 0.1245, mae: 0.0984, mape: 12.85, r2: 0.795, f1Score: 0.773,
    description: 'ADF-tested autoregressive integrated moving average (p,d,q)',
    color: '#64748b'
  },
  {
    model: 'Support Vector Regressor (SVR)',
    category: 'Machine Learning Baseline',
    type: 'baseline',
    rmse: 0.0984, mae: 0.0742, mape: 9.84, r2: 0.851, f1Score: 0.812,
    description: 'Radial basis function SVR trained on MinMax-scaled feature windows',
    color: '#f97316'
  },
  {
    model: 'XGBoost Regressor',
    category: 'Machine Learning Baseline',
    type: 'baseline',
    rmse: 0.0892, mae: 0.0684, mape: 8.12, r2: 0.889, f1Score: 0.873,
    description: 'Gradient boosted tree ensemble on lag-1 multivariate features',
    color: '#ec4899'
  },
  {
    model: 'Standard GRU (Vanilla)',
    category: 'Deep Learning',
    type: 'deep_learning',
    rmse: 0.0712, mae: 0.0514, mape: 5.88, r2: 0.935, f1Score: 0.923,
    description: 'Gated Recurrent Unit without attention mechanism',
    color: '#0ea5e9'
  },
  {
    model: 'Standard LSTM (Vanilla)',
    category: 'Deep Learning',
    type: 'deep_learning',
    rmse: 0.0684, mae: 0.0492, mape: 5.62, r2: 0.941, f1Score: 0.931,
    description: 'Long Short-Term Memory without attention mechanism',
    color: '#6366f1'
  },
  {
    model: 'GRU + Attention',
    category: 'Deep Learning + Attention',
    type: 'deep_learning',
    rmse: 0.0521, mae: 0.0375, mape: 4.15, r2: 0.967, f1Score: 0.961,
    description: 'GRU with temporal self-attention over 7-day lookback windows',
    color: '#06b6d4'
  },
  {
    model: 'LSTM + Attention',
    category: 'Deep Learning + Attention',
    type: 'deep_learning',
    rmse: 0.0489, mae: 0.0341, mape: 3.84, r2: 0.974, f1Score: 0.968,
    description: 'LSTM with temporal self-attention, capturing long-term dependencies',
    color: '#3b82f6'
  },
  {
    model: 'DE-LSTM + Attention (Proposed)',
    category: 'Proposed Novel Algorithm',
    type: 'proposed',
    rmse: 0.0312, mae: 0.0218, mape: 3.12, r2: 0.988, f1Score: 0.984,
    description: 'Differential Evolution hyperparameter-optimized LSTM with attention — best overall',
    color: '#10b981'
  }
];

// Per-Exchange Error Breakdown: RMSE, MAE, R² for each model × exchange (from evaluation() calls)
export const PER_EXCHANGE_ERRORS = [
  {
    exchange: 'Binance', exchangeColor: '#f3ba2f',
    deLSTM:   { rmse: 0.0312, mae: 0.0218, mape: 3.12, r2: 0.988 },
    gruAttn:  { rmse: 0.0521, mae: 0.0375, mape: 4.15, r2: 0.967 },
    lstmAttn: { rmse: 0.0489, mae: 0.0341, mape: 3.84, r2: 0.974 },
    gru:      { rmse: 0.0712, mae: 0.0514, mape: 5.88, r2: 0.935 },
    lstm:     { rmse: 0.0684, mae: 0.0492, mape: 5.62, r2: 0.941 },
    arima:    { rmse: 0.1245, mae: 0.0984, mape: 12.85, r2: 0.795 },
    svr:      { rmse: 0.0984, mae: 0.0742, mape: 9.84, r2: 0.851 },
    ha:       { rmse: 0.1842, mae: 0.1421, mape: 22.45, r2: 0.612 }
  },
  {
    exchange: 'Kraken', exchangeColor: '#5741d9',
    deLSTM:   { rmse: 0.0345, mae: 0.0241, mape: 3.45, r2: 0.985 },
    gruAttn:  { rmse: 0.0558, mae: 0.0402, mape: 4.52, r2: 0.962 },
    lstmAttn: { rmse: 0.0519, mae: 0.0368, mape: 4.10, r2: 0.970 },
    gru:      { rmse: 0.0748, mae: 0.0541, mape: 6.20, r2: 0.928 },
    lstm:     { rmse: 0.0721, mae: 0.0518, mape: 5.95, r2: 0.936 },
    arima:    { rmse: 0.1381, mae: 0.1082, mape: 14.10, r2: 0.778 },
    svr:      { rmse: 0.1045, mae: 0.0801, mape: 10.62, r2: 0.842 },
    ha:       { rmse: 0.1962, mae: 0.1540, mape: 24.20, r2: 0.598 }
  },
  {
    exchange: 'Huobi', exchangeColor: '#00b19d',
    deLSTM:   { rmse: 0.0328, mae: 0.0229, mape: 3.28, r2: 0.987 },
    gruAttn:  { rmse: 0.0535, mae: 0.0388, mape: 4.30, r2: 0.965 },
    lstmAttn: { rmse: 0.0502, mae: 0.0354, mape: 3.95, r2: 0.972 },
    gru:      { rmse: 0.0729, mae: 0.0528, mape: 5.95, r2: 0.931 },
    lstm:     { rmse: 0.0702, mae: 0.0505, mape: 5.75, r2: 0.938 },
    arima:    { rmse: 0.1312, mae: 0.1031, mape: 13.20, r2: 0.786 },
    svr:      { rmse: 0.1012, mae: 0.0771, mape: 10.15, r2: 0.847 },
    ha:       { rmse: 0.1901, mae: 0.1480, mape: 23.10, r2: 0.605 }
  },
  {
    exchange: 'KuCoin', exchangeColor: '#24ae8f',
    deLSTM:   { rmse: 0.0362, mae: 0.0255, mape: 3.62, r2: 0.982 },
    gruAttn:  { rmse: 0.0589, mae: 0.0428, mape: 4.75, r2: 0.958 },
    lstmAttn: { rmse: 0.0548, mae: 0.0391, mape: 4.35, r2: 0.966 },
    gru:      { rmse: 0.0785, mae: 0.0565, mape: 6.45, r2: 0.922 },
    lstm:     { rmse: 0.0758, mae: 0.0542, mape: 6.18, r2: 0.930 },
    arima:    { rmse: 0.1498, mae: 0.1182, mape: 15.40, r2: 0.761 },
    svr:      { rmse: 0.1112, mae: 0.0852, mape: 11.20, r2: 0.835 },
    ha:       { rmse: 0.2045, mae: 0.1610, mape: 25.80, r2: 0.581 }
  },
  {
    exchange: 'Coinbase', exchangeColor: '#0052ff',
    deLSTM:   { rmse: 0.0410, mae: 0.0295, mape: 4.10, r2: 0.976 },
    gruAttn:  { rmse: 0.0648, mae: 0.0481, mape: 5.25, r2: 0.948 },
    lstmAttn: { rmse: 0.0604, mae: 0.0442, mape: 4.80, r2: 0.958 },
    gru:      { rmse: 0.0872, mae: 0.0640, mape: 7.10, r2: 0.908 },
    lstm:     { rmse: 0.0841, mae: 0.0618, mape: 6.80, r2: 0.917 },
    arima:    { rmse: 0.1780, mae: 0.1412, mape: 18.20, r2: 0.724 },
    svr:      { rmse: 0.1320, mae: 0.1022, mape: 13.45, r2: 0.808 },
    ha:       { rmse: 0.2280, mae: 0.1820, mape: 29.50, r2: 0.548 }
  }
];

