import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, ReferenceDot, BarChart, Bar, Cell 
} from 'recharts';
import { 
  AlertTriangle, ShieldAlert, ArrowUpRight, TrendingUp, Filter, 
  Search, Eye, Activity, DollarSign, Layers, Flame, CheckCircle, ChevronRight, Zap, Info, HelpCircle, Cpu
} from 'lucide-react';
import { EXCHANGES, exchangeDatasets, AVAILABLE_MODELS } from '../data/thesisData';

export default function OverviewView({ onInspectTransaction, onOpenGuide, activeModelId, setActiveModelId, onSimulateAttack }) {
  const [selectedExchange, setSelectedExchange] = useState('binance');
  const [selectedMetric, setSelectedMetric] = useState('transaction_amount_usd');
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'anomalies', 'critical'
  const [searchQuery, setSearchQuery] = useState('');
  const [showPrimer, setShowPrimer] = useState(true);

  const currentExchangeInfo = EXCHANGES.find(e => e.id === selectedExchange) || EXCHANGES[0];
  const currentModel = AVAILABLE_MODELS.find(m => m.id === activeModelId) || AVAILABLE_MODELS[0];
  
  const dataset = exchangeDatasets[selectedExchange] || { series: [], totalRecords: 0, anomalyCount: 0 };
  const seriesData = dataset.series || [];

  // Metrics options with clear self-explainable descriptions
  const metricOptions = [
    { id: 'transaction_amount_usd', label: 'USD Volume', desc: 'Aggregated 24-hour total transaction volume in USD', formatter: val => `$${(val / 1e6).toFixed(2)}M` },
    { id: 'etherSent', label: 'ETH Outflow', desc: 'Total Ether transferred out of exchange hot wallet', formatter: val => `${val.toLocaleString()} ETH` },
    { id: 'txCount', label: 'Txn Count', desc: 'Total discrete on-chain transactions processed', formatter: val => `${val} txs` },
    { id: 'feeSpent', label: 'Gas Fee Spent', desc: 'Total transaction fee paid to Ethereum miners/validators', formatter: val => `${val.toFixed(4)} ETH` }
  ];

  const currentMetricObj = metricOptions.find(m => m.id === selectedMetric) || metricOptions[0];

  // Dynamic model risk score adjusting for active model's precision
  const filteredRecords = useMemo(() => {
    return seriesData.map(item => ({
      ...item,
      // Adjust risk score based on active model's sensitivity
      riskScore: Math.min(0.99, Math.max(0.01, +(item.riskScore * (currentModel.riskMultiplier || 1.0)).toFixed(4)))
    })).filter(item => {
      if (filterMode === 'anomalies' && !item.isAnomaly) return false;
      if (filterMode === 'critical' && item.riskScore < 0.90) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return item.date.includes(q) || item.anomalyType.toLowerCase().includes(q) || String(item.index).includes(q);
      }
      return true;
    });
  }, [seriesData, filterMode, searchQuery, currentModel]);

  const totalRecordsAll = Object.values(exchangeDatasets).reduce((acc, curr) => acc + (curr.totalRecords || 0), 0);
  const totalAnomaliesAll = Object.values(exchangeDatasets).reduce((acc, curr) => acc + (curr.anomalyCount || 0), 0);

  // Custom chart tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-chart-tooltip">
          <div className="tooltip-header">
            <span className="tooltip-date">{data.date} (Day #{data.index})</span>
            {data.isAnomaly ? (
              <span className="badge danger pulse-badge">3-Sigma ANOMALY FLAGGED</span>
            ) : (
              <span className="badge success">NORMAL BASELINE</span>
            )}
          </div>
          <div className="tooltip-body">
            <div className="tooltip-row">
              <span className="tooltip-label">{currentMetricObj.label}:</span>
              <span className="tooltip-val highlight">{currentMetricObj.formatter(data[selectedMetric] || 0)}</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">Active Model:</span>
              <span className="tooltip-val" style={{ color: currentModel.color }}>{currentModel.shortName}</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">Anomaly Risk Score:</span>
              <span className="tooltip-val" style={{ color: data.riskScore > 0.8 ? '#ff4b4b' : '#34d399' }}>
                {(data.riskScore * 100).toFixed(1)}% ({data.riskScore > 0.8 ? 'Severe Outlier' : 'Nominal'})
              </span>
            </div>
            {data.isAnomaly && (
              <div className="tooltip-footer">
                <span className="tooltip-anomaly-tag">{data.anomalyType}</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="view-container">
      {/* Self-Explanation Architecture Primer Card */}
      {showPrimer && (
        <div className="glass-panel system-primer-card animate-slide-down">
          <div className="primer-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="primer-icon-pill">
                <Info size={16} color="#60a5fa" />
              </div>
              <h4 className="primer-title">System Concept: Anomaly Detection vs. Market Prediction</h4>
            </div>
            <button className="btn-close-primer" onClick={() => setShowPrimer(false)} title="Dismiss primer">✕</button>
          </div>
          <p className="primer-text">
            This platform is an <strong>on-chain forensic anomaly detector</strong>, not a speculative price predictor. It monitors daily blockchain activity across 15 on-chain variables for each exchange. When a transaction observation spikes far beyond its historical baseline, the AI flags it as a critical anomaly for forensic inspection — detecting events like wash trading, fund drainage, or contract exploits.
          </p>
          <div className="primer-tags-row">
            <span className="primer-tag"><strong>Available Models:</strong> GRU, LSTM, DE-LSTM, Attention, ARIMA</span>
            <span className="primer-tag"><strong>Detection Logic:</strong> Anomaly injected at 3× standard deviation above prediction</span>
            <span className="primer-tag"><strong>Target:</strong> Ethereum Omnibus Wallets</span>
          </div>
        </div>
      )}

      {/* Active Model Architecture Selector */}
      <div className="glass-panel model-selector-bar-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <div className="model-selector-header" style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Cpu size={18} color="#60a5fa" />
              <span style={{ fontSize: '0.88rem', fontWeight: '700', color: '#ffffff' }}>Active Anomaly Detection Core:</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Switch detection engine in real-time to compare recurrent GRU, LSTM, and Evolutionary models
            </span>
          </div>

          <div className="model-pill-selector-row">
            {AVAILABLE_MODELS.map(model => {
              const isSelected = activeModelId === model.id;
              return (
                <button
                  key={model.id}
                  className={`model-pill-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => setActiveModelId(model.id)}
                  style={isSelected ? { borderColor: model.color, background: `${model.color}22` } : {}}
                >
                  <span className="model-dot" style={{ background: model.color }}></span>
                  <span className="model-name-text">{model.shortName}</span>
                  <span className="model-f1-badge">{(model.f1Score * 100).toFixed(1)}% F1</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="simulation-action-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <button className="btn-simulate-attack pulse-button-danger" onClick={onSimulateAttack}>
            <Flame size={18} className="flame-icon-spin" />
            <span>Simulate Hack/Drain</span>
          </button>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Live AI Interception Test</span>
        </div>
      </div>

      {/* KPI Stats Grid with Active Model Updates */}
      <div className="kpi-grid">
        <div className="kpi-card glass-panel" title="Total chronological daily feature vectors compiled across all 5 monitored exchanges">
          <div className="kpi-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
            <Activity size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total On-Chain Snapshots</span>
            <div className="kpi-value">{totalRecordsAll.toLocaleString()} <span className="kpi-unit">days</span></div>
            <div className="kpi-subtext positive">
              <TrendingUp size={14} /> 5 Centralized Exchanges Monitored
            </div>
          </div>
        </div>

        <div className="kpi-card glass-panel alert-glow" title="High-severity 3-sigma structural outlier events isolated by the deep learning engine">
          <div className="kpi-icon-wrapper" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
            <ShieldAlert size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Isolated 3-Sigma Anomalies</span>
            <div className="kpi-value text-danger">{totalAnomaliesAll} <span className="kpi-unit">critical events</span></div>
            <div className="kpi-subtext warning">
              <AlertTriangle size={14} /> Statistical Outliers Flagged
            </div>
          </div>
        </div>

        <div className="kpi-card glass-panel" title={`Accuracy for current active model: ${currentModel.name}`}>
          <div className="kpi-icon-wrapper" style={{ background: `${currentModel.color}25`, color: currentModel.color }}>
            <Zap size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">{currentModel.shortName} F1 Score</span>
            <div className="kpi-value" style={{ color: currentModel.color }}>
              {(currentModel.f1Score * 100).toFixed(1)}% <span className="kpi-unit">(MAPE: {currentModel.mape}%)</span>
            </div>
            <div className="kpi-subtext positive">
              <CheckCircle size={14} /> Latency: {currentModel.latencyMs} ms / batch
            </div>
          </div>
        </div>

        <div className="kpi-card glass-panel" title="Reduction in false alarm error rates compared against traditional statistical ARIMA and moving averages">
          <div className="kpi-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>
            <Layers size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">False Alarm Suppression</span>
            <div className="kpi-value" style={{ color: '#c084fc' }}>
              {currentModel.id.includes('de_lstm') ? '-42.6%' : currentModel.id.includes('gru') ? '-36.4%' : currentModel.id.includes('lstm') ? '-38.2%' : '-12.5%'} <span className="kpi-unit">vs ARIMA</span>
            </div>
            <div className="kpi-subtext neutral">
              <ArrowUpRight size={14} /> {currentModel.category}
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Chart Section */}
      <div className="glass-panel chart-section-panel">
        <div className="chart-controls-bar">
          <div className="exchange-pill-selector">
            {EXCHANGES.map(ex => (
              <button
                key={ex.id}
                className={`exchange-pill-btn ${selectedExchange === ex.id ? 'active' : ''}`}
                onClick={() => setSelectedExchange(ex.id)}
              >
                <span className="pill-logo">{ex.logo}</span>
                <span className="pill-name">{ex.name}</span>
                <span className="pill-count">{exchangeDatasets[ex.id]?.anomalyCount || 0} alerts</span>
              </button>
            ))}
          </div>

          <div className="metric-pill-selector">
            {metricOptions.map(m => (
              <button
                key={m.id}
                className={`metric-pill-btn ${selectedMetric === m.id ? 'active' : ''}`}
                onClick={() => setSelectedMetric(m.id)}
                title={m.desc}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-header-info">
          <div>
            <h3 className="section-title">
              {currentExchangeInfo.name} Time-Series Trajectory & {currentModel.shortName} Detection
            </h3>
            <p className="section-desc">
              Visualizing {currentMetricObj.label} ({currentMetricObj.desc}) processed through <strong>{currentModel.name}</strong> ({currentModel.category}). Glowing red markers highlight exact observations breaching the 3-Sigma anomaly detection threshold.
            </p>
          </div>
          <div className="chart-legend-row">
            <span className="legend-item">
              <span className="legend-line" style={{ background: currentExchangeInfo.color }}></span> Normal Baseline Flow
            </span>
            <span className="legend-item">
              <span className="legend-dot-anom"></span> 3-Sigma Anomaly Flag
            </span>
          </div>
        </div>

        <div className="recharts-wrapper-custom" style={{ width: '100%', height: 340 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={seriesData} margin={{ top: 20, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentExchangeInfo.color} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={currentExchangeInfo.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="date" 
                stroke="#64748b" 
                tick={{ fontSize: 11 }} 
                tickFormatter={str => str.substring(5)} 
              />
              <YAxis 
                stroke="#64748b" 
                tick={{ fontSize: 11 }} 
                tickFormatter={val => currentMetricObj.formatter(val)} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={selectedMetric}
                stroke={currentExchangeInfo.color}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorMetric)"
              />
              {seriesData
                .filter(d => d.isAnomaly)
                .map((anom, idx) => (
                  <ReferenceDot
                    key={idx}
                    x={anom.date}
                    y={anom[selectedMetric]}
                    r={6}
                    fill="#ff0844"
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="pulse-reference-dot"
                  />
                ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Anomaly Ledger Table */}
      <div className="glass-panel table-section-panel">
        <div className="table-header-controls">
          <div>
            <h3 className="section-title">Forensic Transaction & Anomaly Ledger ({currentModel.shortName} Scored)</h3>
            <p className="section-desc">
              Chronological log of multi-feature observations scored by <strong>{currentModel.name}</strong>. Click "Inspect" for full radar root-cause analysis.
            </p>
          </div>

          <div className="table-filter-actions">
            <div className="search-input-wrapper">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search date, type, or index..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-button-group">
              <button
                className={`filter-btn ${filterMode === 'all' ? 'active' : ''}`}
                onClick={() => setFilterMode('all')}
              >
                All Days ({seriesData.length})
              </button>
              <button
                className={`filter-btn alert ${filterMode === 'anomalies' ? 'active' : ''}`}
                onClick={() => setFilterMode('anomalies')}
              >
                <Flame size={14} /> Anomalies Only ({seriesData.filter(d => d.isAnomaly).length})
              </button>
              <button
                className={`filter-btn critical ${filterMode === 'critical' ? 'active' : ''}`}
                onClick={() => setFilterMode('critical')}
              >
                High Risk (&gt;90%)
              </button>
            </div>
          </div>
        </div>

        <div className="table-responsive-container">
          <table className="forensic-table">
            <thead>
              <tr>
                <th>Seq #</th>
                <th>Observation Date</th>
                <th>USD Volume (24h)</th>
                <th>ETH Outflow</th>
                <th>Gas Fee Spent</th>
                <th>Tx Count</th>
                <th>Risk Classification</th>
                <th>{currentModel.shortName} Risk</th>
                <th style={{ textAlign: 'right' }}>Forensic Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.slice(0, 15).map((row, idx) => (
                <tr key={idx} className={row.isAnomaly ? 'anomaly-row' : ''}>
                  <td className="font-mono text-muted">#{row.index}</td>
                  <td className="font-mono">{row.date}</td>
                  <td className="font-mono font-medium">${(row.transaction_amount_usd).toLocaleString()}</td>
                  <td className="font-mono">{row.etherSent.toLocaleString()} ETH</td>
                  <td className="font-mono">{row.feeSpent.toFixed(5)} ETH</td>
                  <td className="font-mono">{row.txCount} txs</td>
                  <td>
                    {row.isAnomaly ? (
                      <span className="badge danger">
                        <Flame size={12} /> {row.anomalyType}
                      </span>
                    ) : (
                      <span className="badge success">
                        <CheckCircle size={12} /> Baseline Normal
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="risk-score-bar-wrapper">
                      <div 
                        className={`risk-score-bar ${row.isAnomaly ? 'danger' : 'safe'}`}
                        style={{ width: `${Math.max(10, row.riskScore * 100)}%` }}
                      ></div>
                      <span className="risk-score-text">{(row.riskScore * 100).toFixed(1)}%</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn-inspect-action"
                      onClick={() => onInspectTransaction({ ...row, exchangeName: currentExchangeInfo.name, exchangeId: selectedExchange, modelName: currentModel.name })}
                      title="Open full root-cause radar breakdown"
                    >
                      <Eye size={14} />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-footer-pagination">
          <span className="pagination-info">
            Showing {Math.min(15, filteredRecords.length)} of {filteredRecords.length} records ({currentExchangeInfo.name} dataset)
          </span>
          <span className="pagination-sub">
            Full 7,239 record feature matrix evaluated via {currentModel.name}.
          </span>
        </div>
      </div>
    </div>
  );
}
