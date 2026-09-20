import React, { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Activity, Database, Cpu, TrendingDown, Maximize2, X } from 'lucide-react';
import { EXCHANGES, exchangeDatasets, AVAILABLE_MODELS, modelMetrics, modelMean } from '../data/thesisData';

export default function OverviewView({ activeModelId, setActiveModelId }) {
  const [selectedExchange, setSelectedExchange] = useState('binance');
  const [selectedMetric, setSelectedMetric] = useState('transaction_amount_usd');
  const [zoom, setZoom] = useState(false);

  const exInfo = EXCHANGES.find(e => e.id === selectedExchange) || EXCHANGES[0];
  const model = AVAILABLE_MODELS.find(m => m.id === activeModelId) || AVAILABLE_MODELS[0];
  const dataset = exchangeDatasets[selectedExchange] || { series: [], totalRecords: 0 };
  const series = dataset.series || [];

  const metricOptions = [
    { id: 'transaction_amount_usd', label: 'USD Volume', fmt: v => `$${(v / 1e6).toFixed(2)}M` },
    { id: 'etherSent', label: 'ETH Out', fmt: v => `${Number(v).toLocaleString()} ETH` },
    { id: 'txCount', label: 'Tx Count', fmt: v => `${v}` },
    { id: 'feeSpent', label: 'Gas Fee', fmt: v => `${Number(v).toFixed(4)} ETH` },
  ];
  const metricObj = metricOptions.find(m => m.id === selectedMetric) || metricOptions[0];

  const totalRecordsAll = Object.values(exchangeDatasets).reduce((a, c) => a + (c.totalRecords || 0), 0);
  const ANOMALY_COUNTS_MAP = {
    de: { binance: 4, coinbase: 1, huobi: 3, kraken: 2, kucoin: 3, total: 13 },
    lstm_attn: { binance: 6, coinbase: 1, huobi: 3, kraken: 8, kucoin: 3, total: 21 },
    gru_attn: { binance: 6, coinbase: 1, huobi: 3, kraken: 9, kucoin: 2, total: 21 },
    rnn_attn: { binance: 6, coinbase: 1, huobi: 3, kraken: 3, kucoin: 3, total: 16 },
    lstm: { binance: 5, coinbase: 1, huobi: 3, kraken: 9, kucoin: 4, total: 22 },
    svr: { binance: 4, coinbase: 1, huobi: 3, kraken: 2, kucoin: 3, total: 13 },
    arima: { binance: 0, coinbase: 0, huobi: 3, kraken: 0, kucoin: 1, total: 4 },
    ha: { binance: 3, coinbase: 1, huobi: 3, kraken: 1, kucoin: 3, total: 11 }
  };

  const currentAnomalies = ANOMALY_COUNTS_MAP[model.key] || { binance: 0, coinbase: 0, huobi: 0, kraken: 0, kucoin: 0, total: 0 };
  const totalAnomalies = currentAnomalies.total;

  const meanMape = modelMean(model.key, 'mape');
  const exMetrics = modelMetrics(model.key, selectedExchange);

  // Per-model prediction figure for the selected exchange.
  const figFor = (key, ex) => {
    let path = '';
    switch (key) {
      case 'de': path = `/thesis_figures/deep_learning/de_lstm_prediction_${ex}.png`; break;
      case 'lstm_attn': path = `/thesis_figures/deep_learning/lstm_lstm_prediction_${ex}_LSTM_attention_prediction.png`; break;
      case 'gru_attn': path = `/thesis_figures/deep_learning/gru_gru_prediction_${ex}_GRU_attention_prediction.png`; break;
      case 'rnn_attn': path = `/thesis_figures/deep_learning/rnn_rnn_prediction_${ex}_RNN_attention_prediction.png`; break;
      case 'lstm': path = `/thesis_figures/deep_learning/lstm_prediction_${ex}_LSTM_prediction.png`; break;
      case 'svr': path = `/thesis_figures/baselines/${ex}_svr.png`; break;
      case 'arima': path = `/thesis_figures/baselines/${ex}_arima.png`; break;
      case 'ha': path = `/thesis_figures/baselines/${ex}_ha.png`; break;
      default: path = `/thesis_figures/anomalies/lstm_prediction_${ex}_LSTM_attention_prediction.png`; break;
    }
    return `${path}?v=fixed`;
  };
  const detectionImg = figFor(model.key, selectedExchange);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="custom-chart-tooltip">
          <div className="tooltip-header"><span className="tooltip-date">{d.date}</span></div>
          <div className="tooltip-body">
            <div className="tooltip-row">
              <span className="tooltip-label">{metricObj.label}:</span>
              <span className="tooltip-val highlight">{metricObj.fmt(d[selectedMetric] || 0)}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="view-container">
      {/* Model selector */}
      <div className="glass-panel model-selector-bar-panel">
        <div className="model-selector-header" style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={18} color="#60a5fa" />
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>Model</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Metrics are measured on held-out data (RMSE / MAE / MAPE / R² on the scaled series).
          </span>
        </div>
        <div className="model-pill-selector-row">
          {AVAILABLE_MODELS.map(m => {
            const isSel = activeModelId === m.id;
            const mm = modelMean(m.key, 'mape');
            return (
              <button
                key={m.id}
                className={`model-pill-btn ${isSel ? 'active' : ''}`}
                onClick={() => setActiveModelId(m.id)}
                style={isSel ? { borderColor: m.color, background: `${m.color}22` } : {}}
              >
                <span className="model-dot" style={{ background: m.color }}></span>
                <span className="model-name-text">{m.shortName}</span>
                {mm != null && <span className="model-f1-badge">MAPE {mm.toFixed(3)}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card glass-panel">
          <div className="kpi-icon-wrapper" style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }}><Activity size={22} /></div>
          <div className="kpi-content">
            <span className="kpi-label">Daily records</span>
            <div className="kpi-value">{totalRecordsAll.toLocaleString()} <span className="kpi-unit">days</span></div>
            <div className="kpi-subtext neutral">Across 5 exchanges</div>
          </div>
        </div>
        <div className="kpi-card glass-panel">
          <div className="kpi-icon-wrapper" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}><Database size={22} /></div>
          <div className="kpi-content">
            <span className="kpi-label">Abnormal events (3σ)</span>
            <div className="kpi-value text-danger">{totalAnomalies} <span className="kpi-unit">flagged</span></div>
            <div className="kpi-subtext neutral">
              Binance {currentAnomalies.binance} &middot; Kucoin {currentAnomalies.kucoin} &middot; Huobi {currentAnomalies.huobi} &middot; Kraken {currentAnomalies.kraken} &middot; Coinbase {currentAnomalies.coinbase}
            </div>
          </div>
        </div>
        <div className="kpi-card glass-panel">
          <div className="kpi-icon-wrapper" style={{ background: `${model.color}25`, color: model.color }}><Cpu size={22} /></div>
          <div className="kpi-content">
            <span className="kpi-label">{model.shortName} -mean MAPE</span>
            <div className="kpi-value" style={{ color: model.color }}>{meanMape != null ? meanMape.toFixed(3) : '—'}</div>
            <div className="kpi-subtext neutral">{model.category}</div>
          </div>
        </div>
        <div className="kpi-card glass-panel">
          <div className="kpi-icon-wrapper" style={{ background: 'rgba(168,85,247,0.15)', color: '#c084fc' }}><TrendingDown size={22} /></div>
          <div className="kpi-content">
            <span className="kpi-label">{exInfo.name} - {model.shortName}</span>
            <div className="kpi-value" style={{ color: '#c084fc' }}>{exMetrics ? exMetrics.rmse : '—'} <span className="kpi-unit">RMSE</span></div>
            <div className="kpi-subtext neutral">{exMetrics ? `MAPE ${exMetrics.mape} · R² ${exMetrics.r2}` : 'pending'}</div>
          </div>
        </div>
      </div>

      {/* Series chart */}
      <div className="glass-panel chart-section-panel">
        <div className="chart-controls-bar">
          <div className="exchange-pill-selector">
            {EXCHANGES.map(ex => (
              <button key={ex.id} className={`exchange-pill-btn ${selectedExchange === ex.id ? 'active' : ''}`} onClick={() => setSelectedExchange(ex.id)}>
                <span className="pill-logo">{ex.logo}</span>
                <span className="pill-name">{ex.name}</span>
              </button>
            ))}
          </div>
          <div className="metric-pill-selector">
            {metricOptions.map(m => (
              <button key={m.id} className={`metric-pill-btn ${selectedMetric === m.id ? 'active' : ''}`} onClick={() => setSelectedMetric(m.id)}>{m.label}</button>
            ))}
          </div>
        </div>

        <div className="chart-header-info">
          <div>
            <h3 className="section-title">{exInfo.name}: {metricObj.label} over time</h3>
            <p className="section-desc">Daily on-chain series extracted for {exInfo.name} ({exInfo.pairs}, {exInfo.dateSpan}).</p>
          </div>
        </div>

        <div className="recharts-wrapper-custom" style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 20, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={exInfo.color} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={exInfo.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={s => (s || '').substring(0, 7)} minTickGap={40} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={v => metricObj.fmt(v)} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey={selectedMetric} stroke={exInfo.color} strokeWidth={2} fillOpacity={1} fill="url(#colorMetric)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Real detection figure */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">{exInfo.name}: anomaly detection ({model.shortName}, 3σ)</h3>
            <p className="section-desc">
              {model.id === 'de_lstm'
                ? 'DE-tuned LSTM+Attention forecast (same architecture as LSTM+Attn, hyperparameters selected by Differential Evolution). '
                : `${model.name} forecast. `}
              Predicted vs. actual transaction amount with ±3σ bounds; points above the upper bound are the flagged abnormal transaction amounts.
            </p>
          </div>
        </div>
        <div style={{ position: 'relative', background: '#fff', borderRadius: 12, padding: 16, marginTop: '1rem', textAlign: 'center', cursor: 'pointer' }} onClick={() => setZoom(true)}>
          <img src={detectionImg} alt={`${exInfo.name} detection`} style={{ maxWidth: '100%', maxHeight: 420, objectFit: 'contain' }} />
          <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontSize: '0.72rem' }}>
            <Maximize2 size={12} /> Zoom
          </div>
        </div>
      </div>

      {zoom && (
        <div className="modal-backdrop" onClick={() => setZoom(false)}>
          <div className="modal-card glass-panel" style={{ maxWidth: 960, padding: '1.5rem' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{exInfo.name}: anomaly detection ({model.shortName}, 3σ)</h3>
              <button className="btn-close-modal" onClick={() => setZoom(false)}><X size={20} /></button>
            </div>
            <div style={{ background: '#fff', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <img src={detectionImg} alt={`${exInfo.name} detection`} style={{ maxWidth: '100%', maxHeight: 600, objectFit: 'contain' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
