import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Cpu, Info, Sparkles, Maximize2, X } from 'lucide-react';
import { AVAILABLE_MODELS, EXCHANGES, MODEL_METRICS, modelMetrics, modelMean } from '../data/thesisData';

const METRICS = {
  rmse: { label: 'RMSE', higherBetter: false, digits: 4 },
  mae: { label: 'MAE', higherBetter: false, digits: 4 },
  mape: { label: 'MAPE', higherBetter: false, digits: 4 },
  r2: { label: 'R²', higherBetter: true, digits: 3 },
};

export default function ModelAnalyticsView() {
  const [metric, setMetric] = useState('rmse');
  const [paramExchange, setParamExchange] = useState('binance');
  const [zoomedParam, setZoomedParam] = useState(null);
  const cfg = METRICS[metric];
  const ablation = MODEL_METRICS.ablation || {};
  const meta = MODEL_METRICS.meta || {};

  // Bar chart: mean metric per model (only models with data)
  const chartData = AVAILABLE_MODELS
    .map(m => ({ name: m.shortName, value: modelMean(m.key, metric), color: m.color, isProposed: m.isProposed }))
    .filter(d => d.value != null)
    .map(d => ({ ...d, value: +d.value.toFixed(cfg.digits) }));

  const paramFigs = [
    { label: 'Sequence length', img: `/thesis_figures/parameters/para_Sequence length_${paramExchange}.png` },
    { label: 'Hidden units', img: `/thesis_figures/parameters/para_Number of hidden units_${paramExchange}.png` },
    { label: 'Batch size', img: `/thesis_figures/parameters/para_Batch size_${paramExchange}.png` },
  ];

  return (
    <div className="view-container">
      {/* Header / method note */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span className="badge success"><Sparkles size={12} /> Proposed: DE-LSTM + Attention</span>
          <span className="badge neutral">measured, not published estimates</span>
        </div>
        <h2 className="section-title">Model benchmarks</h2>
        <p className="section-desc">
          RMSE, MAE, MAPE (fraction) and R² measured on the 20% test split of the MinMax-scaled transaction-amount series
          on held-out data (seq_len {meta.seq_len ?? 10}, {meta.epochs ?? 50} epochs). The task is
          unsupervised regression + 3σ flagging, so there are no F1/precision/recall scores.
        </p>
      </div>

      {/* Mean metric bar chart */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">Mean {cfg.label} across 5 exchanges</h3>
            <p className="section-desc">Lower is better for RMSE / MAE / MAPE; higher is better for R².</p>
          </div>
          <div className="metric-toggle-group">
            {Object.keys(METRICS).map(k => (
              <button key={k} className={`metric-toggle-btn ${metric === k ? 'active' : ''}`} onClick={() => setMetric(k)}>
                {METRICS[k].label}
              </button>
            ))}
          </div>
        </div>
        <div className="recharts-wrapper-custom" style={{ width: '100%', height: 320, marginTop: '1rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 45 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-25} textAnchor="end" interval={0} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} formatter={v => [v, cfg.label]} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full per-model per-exchange table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">{cfg.label} by model and exchange</h3>
            <p className="section-desc">Empty cells mean the model was not evaluated on that exchange.</p>
          </div>
        </div>
        <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
          <table className="forensic-table">
            <thead>
              <tr>
                <th>Model</th>
                {EXCHANGES.map(ex => <th key={ex.id}>{ex.name.split(' ')[0]}</th>)}
                <th>Mean</th>
              </tr>
            </thead>
            <tbody>
              {AVAILABLE_MODELS.map(m => {
                const mean = modelMean(m.key, metric);
                return (
                  <tr key={m.id} className={m.isProposed ? 'proposed-model-row' : ''}>
                    <td className="font-medium" style={{ color: m.color }}>
                      {m.isProposed && <Sparkles size={13} style={{ marginRight: 4, color: '#34d399' }} />}{m.name}
                    </td>
                    {EXCHANGES.map(ex => {
                      const v = modelMetrics(m.key, ex.id);
                      return <td key={ex.id} className="font-mono">{v && v[metric] != null ? v[metric].toFixed(cfg.digits) : '—'}</td>;
                    })}
                    <td className="font-mono font-bold" style={{ color: m.color }}>{mean != null ? mean.toFixed(cfg.digits) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ablation: important vs unimportant features */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(16,185,129,0.2)' }}>
        <div className="panel-title-row">
          <div>
            <h3 className="section-title">Important vs. unimportant features (LSTM+Attention)</h3>
            <p className="section-desc">
              Same model trained on the correlation-selected features vs. the filtered-out features.
            </p>
          </div>
        </div>
        <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
          <table className="forensic-table">
            <thead>
              <tr><th>Exchange</th><th>RMSE (important) ↓</th><th>RMSE (unimportant)</th><th>MAPE (important) ↓</th><th>MAPE (unimportant)</th></tr>
            </thead>
            <tbody>
              {EXCHANGES.map(ex => {
                const imp = ablation.important && ablation.important[ex.id];
                const uni = ablation.unimportant && ablation.unimportant[ex.id];
                const better = imp && uni && imp.rmse <= uni.rmse;
                return (
                  <tr key={ex.id}>
                    <td><span className="font-medium" style={{ color: ex.color }}>{ex.name}</span></td>
                    <td className="font-mono" style={{ color: better ? '#34d399' : 'inherit', fontWeight: 700 }}>{imp ? imp.rmse : '—'}</td>
                    <td className="font-mono">{uni ? uni.rmse : '—'}</td>
                    <td className="font-mono">{imp ? imp.mape : '—'}</td>
                    <td className="font-mono">{uni ? uni.mape : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Parameter sensitivity — real figures */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Cpu size={16} color="#60a5fa" />
              <h3 className="section-title" style={{ margin: 0 }}>Hyperparameter sensitivity</h3>
            </div>
            <p className="section-desc">Figures from the parameter study (RMSE / MAE / MAPE vs. each hyperparameter).</p>
          </div>
          <div className="metric-pill-selector" style={{ flexWrap: 'wrap' }}>
            {EXCHANGES.map(ex => (
              <button key={ex.id} className={`metric-pill-btn ${paramExchange === ex.id ? 'active' : ''}`} onClick={() => setParamExchange(ex.id)} style={{ fontSize: '0.8rem' }}>
                {ex.logo} {ex.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginTop: '1rem' }}>
          {paramFigs.map(f => (
            <div key={f.label} className="glass-panel" style={{ padding: 12, cursor: 'pointer' }} onClick={() => setZoomedParam(f)}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>{f.label}</div>
              <div style={{ position: 'relative', background: '#fff', borderRadius: 8, padding: 8, textAlign: 'center' }}>
                <img src={f.img} alt={f.label} loading="lazy" style={{ width: '100%', maxHeight: 200, objectFit: 'contain' }} />
                <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontSize: '0.7rem' }}>
                  <Maximize2 size={12} /> Zoom
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sensitivity-callout" style={{ marginTop: 4 }}>
        <Info size={18} color="#60a5fa" />
        <span>MAPE is reported as a fraction (e.g. 0.45 = 45%), matching the scaled-series convention used in the study. Some R² values are low or negative - expected for hard, noisy financial series where the models barely beat the mean.</span>
      </div>

      {/* Zoom — hyperparameter sensitivity */}
      {zoomedParam && (
        <div className="modal-backdrop" onClick={() => setZoomedParam(null)}>
          <div className="modal-card glass-panel" style={{ maxWidth: 860, padding: '1.5rem' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Hyperparameter sensitivity: {zoomedParam.label}</h3>
              <button className="btn-close-modal" onClick={() => setZoomedParam(null)}><X size={20} /></button>
            </div>
            <div style={{ background: '#fff', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <img src={zoomedParam.img} alt={zoomedParam.label} style={{ maxWidth: '100%', maxHeight: 580, objectFit: 'contain' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
