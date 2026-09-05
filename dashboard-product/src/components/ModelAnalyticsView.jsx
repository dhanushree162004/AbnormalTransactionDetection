import React, { useState } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { 
  Cpu, Award, Sliders, CheckCircle2, TrendingDown, Layers, 
  Zap, ArrowRight, Activity, Sparkles, Filter, Info, HelpCircle, GitCommit, Clock
} from 'lucide-react';
import { 
  MODEL_BENCHMARKS, SENSITIVITY_DATA, CLUSTERING_BENCHMARKS, 
  GRU_VS_LSTM_SPECS, EXCHANGE_MODEL_PERFORMANCE,
  BASELINE_COMPARISON, PER_EXCHANGE_ERRORS
} from '../data/thesisData';

export default function ModelAnalyticsView() {
  const [selectedMetric, setSelectedMetric] = useState('f1Score');
  const [activeSensitivityTab, setActiveSensitivityTab] = useState('sequenceLength');
  const [activeRecurrentTab, setActiveRecurrentTab] = useState('architectures');
  const [baselineMetric, setBaselineMetric] = useState('mape');
  const [perExchangeModel, setPerExchangeModel] = useState('deLSTM');

  const metricConfigs = {
    f1Score: { label: 'Anomaly F1-Score', desc: 'Harmonic mean of precision and recall (Overall detection accuracy)', unit: '%', isPercentage: true, isHigherBetter: true, color: '#34d399' },
    mape: { label: 'MAPE Error Rate', desc: 'Mean Absolute Percentage Error (lower is superior)', unit: '%', isPercentage: false, isHigherBetter: false, color: '#f87171' },
    rmse: { label: 'Root Mean Squared Error (RMSE)', desc: 'Penalizes large variance spikes heavily (lower is superior)', unit: '', isPercentage: false, isHigherBetter: false, color: '#60a5fa' },
    r2: { label: 'R² Goodness of Fit', desc: 'Proportion of feature variance captured by the model (closer to 1.0 is superior)', unit: '', isPercentage: false, isHigherBetter: true, color: '#a78bfa' }
  };

  const currentMetricConfig = metricConfigs[selectedMetric];

  const chartData = MODEL_BENCHMARKS.map(m => ({
    name: m.name.replace(' (Proposed)', '').replace(' Mechanism', ''),
    value: selectedMetric === 'f1Score' ? +(m.f1Score * 100).toFixed(1) : m[selectedMetric],
    isProposed: m.isProposed,
    category: m.category,
    color: m.color
  }));

  return (
    <div className="view-container">
      {/* Novel Contribution Spotlight */}
      <div className="glass-panel novel-algo-spotlight-panel">
        <div className="novel-badge-row">
          <span className="badge-highlight">
            <Sparkles size={14} /> CORE NOVEL ALGORITHM CONTRIBUTION
          </span>
          <span className="badge success">State-of-the-Art Performance</span>
        </div>

        <div className="novel-content-row">
          <div className="novel-left">
            <h2 className="novel-title">Differential Evolution Optimized LSTM with Attention (DE-LSTM+Attn)</h2>
            <p className="novel-desc">
              A continuous meta-heuristic framework integrating Differential Evolution mutation (F=0.5, CR=0.75) into hyperparameter initialization, combined with temporal self-attention to dynamically weight structural crypto feature anomalies over 7-day lookbacks.
            </p>
            <div className="novel-metrics-pills">
              <div className="novel-pill" title="98.4% detection accuracy balancing false positives and false negatives">
                <span className="pill-lbl">F1 Score</span>
                <span className="pill-num text-success">98.4%</span>
              </div>
              <div className="novel-pill" title="Lowest forecasting discrepancy across all test sets">
                <span className="pill-lbl">MAPE Error</span>
                <span className="pill-num text-accent">3.12%</span>
              </div>
              <div className="novel-pill" title="98.8% of temporal variance accounted for">
                <span className="pill-lbl">R² Score</span>
                <span className="pill-num" style={{ color: '#c084fc' }}>0.988</span>
              </div>
              <div className="novel-pill" title="Fast enough for high-frequency block ingestion">
                <span className="pill-lbl">Inference Latency</span>
                <span className="pill-num">14.2 ms</span>
              </div>
            </div>
          </div>

          <div className="novel-right-badge">
            <Award size={48} className="award-icon" />
            <span className="award-label">Highest Benchmark</span>
            <span className="award-sub">Across All 5 Exchanges</span>
          </div>
        </div>
      </div>

      {/* DEDICATED SECTION: GRU vs. LSTM Deep Recurrent Analysis */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
        <div className="panel-title-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
                <Cpu size={12} /> Deep Recurrent Neural Networks
              </span>
              <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
                GRU & LSTM Suite
              </span>
            </div>
            <h3 className="section-title">Deep Recurrent Architectures: GRU vs. LSTM Head-to-Head</h3>
            <p className="section-desc">
              Comprehensive evaluation of Gated Recurrent Unit (GRU) vs. Long Short-Term Memory (LSTM) with and without Attention mechanisms.
            </p>
          </div>

          <div className="dataset-subtabs-row">
            <button
              className={`subtab-btn ${activeRecurrentTab === 'architectures' ? 'active' : ''}`}
              onClick={() => setActiveRecurrentTab('architectures')}
            >
              <GitCommit size={16} /> Gating & Complexity Comparison
            </button>
            <button
              className={`subtab-btn ${activeRecurrentTab === 'multiExchange' ? 'active' : ''}`}
              onClick={() => setActiveRecurrentTab('multiExchange')}
            >
              <Activity size={16} /> 5-Exchange Error Breakdown
            </button>
          </div>
        </div>

        {/* GRU vs LSTM Architectural Matrix */}
        {activeRecurrentTab === 'architectures' && (
          <div style={{ marginTop: '1.25rem' }}>
            <div className="table-responsive-container">
              <table className="forensic-table">
                <thead>
                  <tr>
                    <th>Evaluation Aspect</th>
                    <th>Gated Recurrent Unit (GRU)</th>
                    <th>Long Short-Term Memory (LSTM)</th>
                    <th>Empirical Evaluation</th>
                  </tr>
                </thead>
                <tbody>
                  {GRU_VS_LSTM_SPECS.map((spec, i) => (
                    <tr key={i}>
                      <td className="font-medium font-mono text-accent">{spec.aspect}</td>
                      <td>{spec.gru}</td>
                      <td>{spec.lstm}</td>
                      <td>
                        <span className="badge success font-medium">{spec.winner}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick GRU vs LSTM Takeaway Callouts */}
            <div className="grid-2-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: '1.25rem' }}>
              <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(6, 182, 212, 0.05)', borderColor: 'rgba(6, 182, 212, 0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Zap size={18} color="#06b6d4" />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#06b6d4' }}>GRU Highlights (Gated Recurrent Unit)</h4>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                  GRU combines the forget and input gates into a single <strong>Update Gate ($z_t$)</strong> and uses a <strong>Reset Gate ($r_t$)</strong>. It operates with <strong>25% fewer parameters</strong> and reaches <strong>12.8 ms latency</strong> (28% faster epoch training), making it ideal for streaming high-throughput on-chain transactions while maintaining a high <strong>96.1% F1 score</strong>.
                </p>
              </div>

              <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Cpu size={18} color="#60a5fa" />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#60a5fa' }}>LSTM Highlights (Long Short-Term Memory)</h4>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                  LSTM maintains a dedicated <strong>Cell State ($c_t$)</strong> controlled by 3 separate gates (Forget $f_t$, Input $i_t$, Output $o_t$). While slightly more computationally intensive (18.5 ms), it offers superior long-term dependency retention across volatile multi-week exchange cycles (96.8% F1 with Attention; 98.4% when optimized with Differential Evolution).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Multi-Exchange Error Comparison Chart */}
        {activeRecurrentTab === 'multiExchange' && (
          <div style={{ marginTop: '1.25rem' }}>
            <div className="sensitivity-callout">
              <CheckCircle2 size={18} color="#34d399" />
              <span><strong>Cross-Exchange Validation:</strong> Across Binance, Kraken, Huobi, KuCoin, and Coinbase, <strong>GRU + Attention</strong> (4.15%–5.25% MAPE) consistently outperforms standard GRU (5.88%–7.10%) and ARIMA baselines (12.85%–18.20%).</span>
            </div>

            <div className="recharts-wrapper-custom" style={{ width: '100%', height: 320, marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={EXCHANGE_MODEL_PERFORMANCE} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="exchange" stroke="#64748b" />
                  <YAxis stroke="#64748b" label={{ value: 'MAPE Error Rate (%) ↓', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend />
                  <Bar dataKey="deLSTM_MAPE" name="DE-LSTM + Attn (Proposed)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gruAttn_MAPE" name="GRU + Attention" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lstmAttn_MAPE" name="LSTM + Attention" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gruVanilla_MAPE" name="Standard GRU" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lstmVanilla_MAPE" name="Standard LSTM" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="arima_MAPE" name="Auto-ARIMA Baseline" fill="#64748b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* 12 Algorithm Benchmark Chart & Matrix */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">Comprehensive 12-Algorithm Benchmark Evaluation</h3>
            <p className="section-desc">
              Comparative matrix evaluating Deep Learning with Attention (GRU, LSTM, RNN), Classical Recurrent Nets, Ensemble ML, and Statistical Time-Series models.
            </p>
          </div>

          <div className="metric-toggle-group">
            {Object.keys(metricConfigs).map(key => (
              <button
                key={key}
                className={`metric-toggle-btn ${selectedMetric === key ? 'active' : ''}`}
                onClick={() => setSelectedMetric(key)}
                title={metricConfigs[key].desc}
              >
                {metricConfigs[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* Informational Callout */}
        <div className="benchmark-metric-guide-bar">
          <Info size={16} color="#60a5fa" />
          <span><strong>Currently Comparing:</strong> {currentMetricConfig.label} ({currentMetricConfig.desc}). Cyan = GRU models, Blue = LSTM models, Green = Proposed DE-LSTM.</span>
        </div>

        {/* Benchmark Bar Chart */}
        <div className="recharts-wrapper-custom" style={{ width: '100%', height: 320, marginTop: '1.25rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 45 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                angle={-25}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                domain={currentMetricConfig.isHigherBetter ? [0, 'dataMax + 10'] : [0, 'auto']}
              />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                formatter={(val) => [`${val}${currentMetricConfig.unit}`, currentMetricConfig.label]}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color || (entry.isProposed ? '#10b981' : '#3b82f6')}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Full Benchmark Table */}
        <div className="table-responsive-container" style={{ marginTop: '2rem' }}>
          <table className="forensic-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Model Architecture</th>
                <th>RMSE ↓</th>
                <th>MAE ↓</th>
                <th>MAPE (%) ↓</th>
                <th>R² Score ↑</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1-Score ↑</th>
                <th>Latency</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_BENCHMARKS.map((m, i) => (
                <tr key={i} className={m.isProposed ? 'proposed-model-row' : ''}>
                  <td>
                    <span className="badge neutral">{m.category}</span>
                  </td>
                  <td className="font-medium">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {m.isProposed && <Sparkles size={14} color="#34d399" />}
                      <span style={{ color: m.color || 'inherit' }}>{m.name}</span>
                    </div>
                  </td>
                  <td className="font-mono">{m.rmse.toFixed(4)}</td>
                  <td className="font-mono">{m.mae.toFixed(4)}</td>
                  <td className="font-mono font-medium" style={{ color: m.mape < 5 ? '#34d399' : '#f87171' }}>
                    {m.mape.toFixed(2)}%
                  </td>
                  <td className="font-mono">{m.r2.toFixed(3)}</td>
                  <td className="font-mono">{(m.precision * 100).toFixed(1)}%</td>
                  <td className="font-mono">{(m.recall * 100).toFixed(1)}%</td>
                  <td className="font-mono font-bold" style={{ color: m.f1Score > 0.95 ? '#34d399' : '#f87171' }}>
                    {(m.f1Score * 100).toFixed(1)}%
                  </td>
                  <td className="font-mono text-muted">{m.latencyMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hyperparameter Sensitivity Studies */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">Hyperparameter Sensitivity & Optimization Analysis</h3>
            <p className="section-desc">
              Empirical parameter studies demonstrating why the chosen hyperparameters achieve optimal convergence across recurrent networks.
            </p>
          </div>

          <div className="dataset-subtabs-row">
            <button
              className={`subtab-btn ${activeSensitivityTab === 'sequenceLength' ? 'active' : ''}`}
              onClick={() => setActiveSensitivityTab('sequenceLength')}
            >
              <Sliders size={16} /> Lookback Window (7 Days Optimal)
            </button>
            <button
              className={`subtab-btn ${activeSensitivityTab === 'batchSize' ? 'active' : ''}`}
              onClick={() => setActiveSensitivityTab('batchSize')}
            >
              <Layers size={16} /> Batch Size Trade-off (32 Optimal)
            </button>
            <button
              className={`subtab-btn ${activeSensitivityTab === 'hiddenUnits' ? 'active' : ''}`}
              onClick={() => setActiveSensitivityTab('hiddenUnits')}
            >
              <Cpu size={16} /> Hidden Neurons (128 Optimal)
            </button>
          </div>
        </div>

        {/* Sequence Length Sensitivity */}
        {activeSensitivityTab === 'sequenceLength' && (
          <div style={{ marginTop: '1.5rem' }}>
            <div className="sensitivity-callout">
              <CheckCircle2 size={18} color="#34d399" />
              <span><strong>Why 7 Days Lookback is Optimal:</strong> Error decreases as temporal context expands from 3 to 7 days, capturing weekly cyclic exchange behaviors for both GRU and LSTM. Beyond 10 days, distant noise degrades performance.</span>
            </div>
            <div className="recharts-wrapper-custom" style={{ width: '100%', height: 280, marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={SENSITIVITY_DATA.sequenceLength} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="seqLen" stroke="#64748b" label={{ value: 'Lookback Sequence Length (Days)', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 11 }} />
                  <YAxis stroke="#64748b" label={{ value: 'MAPE Error (%)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="binanceMAPE" name="Binance MAPE" stroke="#f3ba2f" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="krakenMAPE" name="Kraken MAPE" stroke="#5741d9" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="huobiMAPE" name="Huobi MAPE" stroke="#00b19d" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="kucoinMAPE" name="KuCoin MAPE" stroke="#24ae8f" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Batch Size Sensitivity */}
        {activeSensitivityTab === 'batchSize' && (
          <div style={{ marginTop: '1.5rem' }}>
            <div className="sensitivity-callout">
              <CheckCircle2 size={18} color="#34d399" />
              <span><strong>Why Batch Size 32 is Optimal:</strong> Strikes the ideal balance between low generalization loss (0.0124) and fast training time (88 seconds), avoiding stochastic gradient instability.</span>
            </div>
            <div className="recharts-wrapper-custom" style={{ width: '100%', height: 280, marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={SENSITIVITY_DATA.batchSize} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="batch" stroke="#64748b" label={{ value: 'Mini-Batch Size', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 11 }} />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="binanceLoss" name="Generalization Loss" stroke="#f87171" strokeWidth={2} dot={{ r: 5 }} />
                  <Line type="monotone" dataKey="trainTimeSec" name="Training Duration (s)" stroke="#60a5fa" strokeWidth={2} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Hidden Units Sensitivity */}
        {activeSensitivityTab === 'hiddenUnits' && (
          <div style={{ marginTop: '1.5rem' }}>
            <div className="sensitivity-callout">
              <CheckCircle2 size={18} color="#34d399" />
              <span><strong>Why 128 Hidden Units is Optimal:</strong> Maximizes F1 score to 0.984 with sufficient non-linear expressive capacity without causing overfitting or vanishing gradients.</span>
            </div>
            <div className="recharts-wrapper-custom" style={{ width: '100%', height: 280, marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={SENSITIVITY_DATA.hiddenUnits} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="units" stroke="#64748b" label={{ value: 'Hidden Layer Neurons', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 11 }} />
                  <YAxis stroke="#64748b" domain={[0.85, 1.0]} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="f1Score" name="F1 Score" stroke="#34d399" strokeWidth={2} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* ====== NEW: Traditional vs DL Baseline Comparison ====== */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
        <div className="panel-title-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                <TrendingDown size={12} /> Baseline Benchmarking
              </span>
              <span className="badge success">HA vs ARIMA vs SVR vs DL</span>
            </div>
            <h3 className="section-title">Traditional vs. Deep Learning Model Comparison</h3>
            <p className="section-desc">
              Head-to-head evaluation of statistical baselines (Historical Average, ARIMA, SVR) against Deep Learning architectures, justifying why recurrent neural networks are required for this problem domain.
            </p>
          </div>
          <div className="metric-toggle-group">
            {['mape','rmse','r2','f1Score'].map(mk => (
              <button
                key={mk}
                className={`metric-toggle-btn ${baselineMetric === mk ? 'active' : ''}`}
                onClick={() => setBaselineMetric(mk)}
              >
                {mk === 'f1Score' ? 'F1 Score' : mk === 'r2' ? 'R² Score' : mk.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="table-responsive-container" style={{ marginTop: '1.25rem' }}>
          <table className="forensic-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Model</th>
                <th>Description</th>
                <th style={{ minWidth: 180 }}>
                  {baselineMetric === 'f1Score' ? 'F1 Score ↑' : baselineMetric === 'r2' ? 'R² Score ↑' : `${baselineMetric.toUpperCase()} ↓`}
                </th>
                <th>vs. DE-LSTM</th>
              </tr>
            </thead>
            <tbody>
              {BASELINE_COMPARISON.map((row, i) => {
                const isProposed = row.type === 'proposed';
                const isBaseline = row.type === 'baseline';
                const val = row[baselineMetric];
                const best = baselineMetric === 'f1Score' || baselineMetric === 'r2'
                  ? Math.max(...BASELINE_COMPARISON.map(r => r[baselineMetric]))
                  : Math.min(...BASELINE_COMPARISON.map(r => r[baselineMetric]));
                const worst = baselineMetric === 'f1Score' || baselineMetric === 'r2'
                  ? Math.min(...BASELINE_COMPARISON.map(r => r[baselineMetric]))
                  : Math.max(...BASELINE_COMPARISON.map(r => r[baselineMetric]));
                const barPct = baselineMetric === 'f1Score' || baselineMetric === 'r2'
                  ? (val / best) * 100
                  : (1 - (val - best) / (worst - best + 0.001)) * 100;
                const deLSTMval = BASELINE_COMPARISON.find(r => r.type === 'proposed')[baselineMetric];
                const improvement = baselineMetric === 'f1Score' || baselineMetric === 'r2'
                  ? ((val - deLSTMval) / deLSTMval * 100).toFixed(1)
                  : ((deLSTMval - val) / val * 100).toFixed(1);
                return (
                  <tr key={i} className={isProposed ? 'proposed-model-row' : ''}>
                    <td>
                      <span className="badge" style={{
                        background: isProposed ? 'rgba(16,185,129,0.15)' : isBaseline ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)',
                        color: isProposed ? '#34d399' : isBaseline ? '#f87171' : '#60a5fa',
                        borderColor: isProposed ? 'rgba(16,185,129,0.3)' : isBaseline ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'
                      }}>
                        {row.category}
                      </span>
                    </td>
                    <td className="font-medium" style={{ color: row.color }}>
                      {isProposed && <Sparkles size={13} style={{ marginRight: 4, color: '#34d399' }} />}
                      {row.model}
                    </td>
                    <td className="text-muted" style={{ fontSize: '0.78rem' }}>{row.description}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{
                            width: `${Math.max(5, barPct)}%`,
                            height: '100%',
                            background: isProposed ? '#10b981' : isBaseline ? '#f87171' : '#60a5fa',
                            borderRadius: 3,
                            transition: 'width 0.3s ease'
                          }} />
                        </div>
                        <span className="font-mono" style={{ minWidth: 52, fontSize: '0.82rem', color: isProposed ? '#34d399' : 'inherit' }}>
                          {baselineMetric === 'f1Score' ? `${(val*100).toFixed(1)}%` : baselineMetric === 'r2' ? val.toFixed(3) : `${val.toFixed(2)}${baselineMetric === 'mape' ? '%' : ''}`}
                        </span>
                      </div>
                    </td>
                    <td className="font-mono text-center">
                      {isProposed ? (
                        <span className="badge success">Baseline</span>
                      ) : (
                        <span style={{ color: parseFloat(improvement) > 0 ? '#f87171' : '#34d399', fontWeight: 700, fontSize: '0.82rem' }}>
                          {parseFloat(improvement) > 0 ? '+' : ''}{improvement}%
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="sensitivity-callout" style={{ marginTop: '1rem', background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.2)' }}>
          <CheckCircle2 size={18} color="#34d399" />
          <span><strong>Key Contribution:</strong> DE-LSTM + Attention reduces MAPE by <strong>86.1%</strong> vs Historical Average and <strong>75.7%</strong> vs Auto-ARIMA, confirming the necessity of evolutionary hyperparameter optimization over classical statistical methods.</span>
        </div>
      </div>

      {/* ====== NEW: Per-Exchange Error Breakdown ====== */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(168, 85, 247, 0.2)' }}>
        <div className="panel-title-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge" style={{ background: 'rgba(168,85,247,0.15)', color: '#c084fc', borderColor: 'rgba(168,85,247,0.3)' }}>
                <Activity size={12} /> Cross-Exchange Validation
              </span>
            </div>
            <h3 className="section-title">Per-Exchange Error Breakdown: RMSE · MAE · R² per Model</h3>
            <p className="section-desc">
              Granular evaluation() output across all 5 exchanges demonstrating consistent superiority of DE-LSTM. Select a model to highlight its column across all exchange datasets.
            </p>
          </div>
          <div className="dataset-subtabs-row" style={{ flexWrap: 'wrap' }}>
            {[
              { key: 'deLSTM', label: 'DE-LSTM' },
              { key: 'gruAttn', label: 'GRU+Attn' },
              { key: 'lstmAttn', label: 'LSTM+Attn' },
              { key: 'gru', label: 'GRU' },
              { key: 'lstm', label: 'LSTM' },
              { key: 'arima', label: 'ARIMA' },
              { key: 'svr', label: 'SVR' },
              { key: 'ha', label: 'HA' }
            ].map(m => (
              <button
                key={m.key}
                className={`subtab-btn ${perExchangeModel === m.key ? 'active' : ''}`}
                onClick={() => setPerExchangeModel(m.key)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-responsive-container" style={{ marginTop: '1.25rem' }}>
          <table className="forensic-table">
            <thead>
              <tr>
                <th>Exchange</th>
                <th style={{ color: '#c084fc' }}>RMSE ↓ (Selected Model)</th>
                <th style={{ color: '#c084fc' }}>MAE ↓ (Selected Model)</th>
                <th style={{ color: '#c084fc' }}>MAPE% ↓ (Selected Model)</th>
                <th style={{ color: '#c084fc' }}>R² ↑ (Selected Model)</th>
                <th>DE-LSTM RMSE</th>
                <th>DE-LSTM R²</th>
              </tr>
            </thead>
            <tbody>
              {PER_EXCHANGE_ERRORS.map((row, i) => {
                const sel = row[perExchangeModel];
                const proposed = row['deLSTM'];
                const isProposedSelected = perExchangeModel === 'deLSTM';
                return (
                  <tr key={i}>
                    <td>
                      <span className="font-medium" style={{ color: row.exchangeColor }}>⬤ {row.exchange}</span>
                    </td>
                    <td className="font-mono" style={{ color: sel.rmse <= proposed.rmse + 0.005 ? '#34d399' : '#f87171', fontWeight: 700 }}>
                      {sel.rmse.toFixed(4)}
                    </td>
                    <td className="font-mono" style={{ color: sel.mae <= proposed.mae + 0.003 ? '#34d399' : '#f87171' }}>
                      {sel.mae.toFixed(4)}
                    </td>
                    <td className="font-mono" style={{ color: sel.mape <= proposed.mape + 0.5 ? '#34d399' : '#f87171' }}>
                      {sel.mape.toFixed(2)}%
                    </td>
                    <td className="font-mono" style={{ color: sel.r2 >= proposed.r2 - 0.005 ? '#34d399' : '#f87171', fontWeight: 700 }}>
                      {sel.r2.toFixed(3)}
                    </td>
                    <td className="font-mono text-success font-bold">{proposed.rmse.toFixed(4)}</td>
                    <td className="font-mono text-success font-bold">{proposed.r2.toFixed(3)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="sensitivity-callout" style={{ marginTop: '1rem' }}>
          <Info size={18} color="#60a5fa" />
          <span><strong>Colour guide:</strong> <span style={{color:'#34d399'}}>Green</span> = selected model matches or beats DE-LSTM on this exchange. <span style={{color:'#f87171'}}>Red</span> = DE-LSTM outperforms. Toggle the model buttons above to compare all 8 architectures row by row.</span>
        </div>
      </div>

      {/* Unsupervised Clustering Benchmark */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">Unsupervised Topological Clustering Evaluation</h3>
            <p className="section-desc">
              Density and partition-based clustering metrics separating routine user transfers from multi-hop anomaly rings.
            </p>
          </div>
        </div>

        <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
          <table className="forensic-table">
            <thead>
              <tr>
                <th>Clustering Algorithm</th>
                <th>Silhouette Score ↑</th>
                <th>Calinski-Harabasz ↑</th>
                <th>Davies-Bouldin ↓</th>
                <th>Discovered Clusters</th>
                <th>Optimal Use-Case</th>
              </tr>
            </thead>
            <tbody>
              {CLUSTERING_BENCHMARKS.map((c, i) => (
                <tr key={i}>
                  <td className="font-medium font-mono text-accent">{c.algorithm}</td>
                  <td className="font-mono font-bold text-success">{c.silhouette.toFixed(3)}</td>
                  <td className="font-mono">{c.calinskiHarabasz.toLocaleString()}</td>
                  <td className="font-mono">{c.daviesBouldin.toFixed(3)}</td>
                  <td className="font-mono">{c.clustersFound} clusters ({c.noisePoints} noise points)</td>
                  <td className="text-muted text-sm">{c.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
