import React, { useState } from 'react';
import { Dna, Network, Maximize2, X } from 'lucide-react';
import { EXCHANGES, PER_EXCHANGE_ERRORS } from '../data/thesisData';
import metrics from '../data/metrics.json';

const CLUSTER_ALGOS = [
  { id: 'DBSCAN', label: 'DBSCAN', params: 'eps = 1000, min_samples = 5' },
  { id: 'K-Means', label: 'K-Means', params: 'n_clusters = 3' },
  { id: 'OPTICS', label: 'OPTICS', params: 'default parameters' },
  { id: 'Birch', label: 'Birch', params: 'threshold = 0.5, n_clusters = 3' },
];

export default function DEAndClusteringView() {
  const [tab, setTab] = useState('clustering');
  const [exchange, setExchange] = useState('binance');
  const [algo, setAlgo] = useState('DBSCAN');
  const [zoom, setZoom] = useState(false);
  const [zoomDe, setZoomDe] = useState(false);

  const exInfo = EXCHANGES.find(e => e.id === exchange) || EXCHANGES[0];
  const algoInfo = CLUSTER_ALGOS.find(a => a.id === algo) || CLUSTER_ALGOS[0];
  const clusterImg = `/thesis_figures/clustering/${algo}_${exchange}.png`;

  const de = metrics?.de || {};
  const deParams = de.best_params;
  const deMetrics = de.metrics || {};
  const deLstmImg = `/thesis_figures/anomalies/lstm_prediction_${exchange}_LSTM_attention_prediction.png`;

  const fmt = (m, k) => (m && m[k] != null ? m[k] : '—');

  return (
    <div className="view-container">
      {/* Header */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
              Differential Evolution & Clustering
            </h2>
            <p className="section-desc">
              Differential Evolution hyperparameter search for the LSTM+Attention detector, and unsupervised clustering of transaction volume.
            </p>
          </div>
          <div className="dataset-subtabs-row" style={{ border: 'none', padding: 0 }}>
            <button
              className={`subtab-btn ${tab === 'clustering' ? 'active' : ''}`}
              onClick={() => setTab('clustering')}
              style={{ background: tab === 'clustering' ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: tab === 'clustering' ? '#93c5fd' : 'inherit' }}
            >
              <Network size={16} /> Clustering
            </button>
            <button
              className={`subtab-btn ${tab === 'de' ? 'active' : ''}`}
              onClick={() => setTab('de')}
              style={{ background: tab === 'de' ? 'rgba(168, 85, 247, 0.2)' : 'transparent', color: tab === 'de' ? '#e9d5ff' : 'inherit' }}
            >
              <Dna size={16} /> Differential Evolution
            </button>
          </div>
        </div>
      </div>

      {/* CLUSTERING */}
      {tab === 'clustering' && (
        <div className="view-container">
          <div className="glass-panel chart-section-panel">
            <div className="chart-controls-bar">
              <div className="exchange-pill-selector">
                {EXCHANGES.map(ex => (
                  <button key={ex.id} className={`exchange-pill-btn ${exchange === ex.id ? 'active' : ''}`} onClick={() => setExchange(ex.id)}>
                    <span className="pill-logo">{ex.logo}</span>
                    <span className="pill-name">{ex.name}</span>
                  </button>
                ))}
              </div>
              <div className="metric-pill-selector">
                {CLUSTER_ALGOS.map(a => (
                  <button key={a.id} className={`metric-pill-btn ${algo === a.id ? 'active' : ''}`} onClick={() => setAlgo(a.id)}>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="chart-header-info">
              <div>
                <h3 className="section-title">{exInfo.name}: {algoInfo.label} clustering</h3>
                <p className="section-desc">
                  Each point is a day in the test split, plotted as transaction volume (USD) vs. time and coloured by cluster. Parameters: <span className="font-mono">{algoInfo.params}</span>. No PCA or feature standardization is applied — clustering runs directly on the 2D (time, volume) points.
                </p>
              </div>
            </div>

            <div style={{ position: 'relative', background: '#ffffff', borderRadius: 12, padding: 16, marginTop: '1rem', cursor: 'pointer', textAlign: 'center' }} onClick={() => setZoom(true)}>
              <img src={clusterImg} alt={`${algoInfo.label} ${exInfo.name}`} style={{ maxWidth: '100%', maxHeight: 460, objectFit: 'contain' }} />
              <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontSize: '0.72rem' }}>
                <Maximize2 size={12} /> Zoom
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 className="section-title">Algorithms compared</h3>
            <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
              <table className="forensic-table">
                <thead>
                  <tr><th>Algorithm</th><th>Type</th><th>Parameters</th></tr>
                </thead>
                <tbody>
                  <tr><td className="font-mono text-accent">DBSCAN</td><td>Density-based</td><td className="font-mono">eps = 1000, min_samples = 5</td></tr>
                  <tr><td className="font-mono text-accent">K-Means</td><td>Centroid partition</td><td className="font-mono">n_clusters = 3</td></tr>
                  <tr><td className="font-mono text-accent">OPTICS</td><td>Density ordering</td><td className="font-mono">default</td></tr>
                  <tr><td className="font-mono text-accent">Birch</td><td>Hierarchical CF-tree</td><td className="font-mono">threshold = 0.5, n_clusters = 3</td></tr>
                </tbody>
              </table>
            </div>
            <p className="section-desc" style={{ marginTop: '0.75rem' }}>

            </p>
          </div>
        </div>
      )}

      {/* DIFFERENTIAL EVOLUTION */}
      {tab === 'de' && (
        <div className="view-container">
          <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
            <h3 className="section-title">Differential Evolution hyperparameter search</h3>
            <p className="section-desc">
              A custom Differential Evolution optimizer searches the LSTM+Attention hyperparameters
              <span className="font-mono"> [n_units, seq_len, batch_size]</span> to minimize the total forecasting RMSE across the five exchanges.

            </p>

            <div className="specs-list" style={{ marginTop: '1rem' }}>
              <div className="spec-item"><span className="spec-label">Objective</span><span className="spec-val font-mono">minimize Σ RMSE over 5 exchanges</span></div>
              <div className="spec-item"><span className="spec-label">Search bounds</span><span className="spec-val font-mono">n_units [8,128] · seq_len [5,80] · batch [8,128]</span></div>
              <div className="spec-item"><span className="spec-label">Operators</span><span className="spec-val font-mono">DE/rand/1/bin, F = 0.5, CR = 0.75</span></div>
              {deParams ? (
                <div className="spec-item"><span className="spec-label">DE-selected hyperparameters</span>
                  <span className="spec-val font-mono text-success">n_units = {deParams.n_units} · seq_len = {deParams.seq_len} · batch = {deParams.batch_size}</span>
                </div>
              ) : (
                <div className="spec-item"><span className="spec-label">DE-selected hyperparameters</span><span className="spec-val font-mono text-muted">pending run</span></div>
              )}
            </div>
          </div>

          <div className="subtab-content-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 className="section-title">DE-LSTM per-exchange error</h3>
              <p className="section-desc">Measured RMSE / MAE / MAPE (fraction) / R² for the DE-tuned LSTM+Attention model.</p>
              <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
                <table className="forensic-table">
                  <thead><tr><th>Exchange</th><th>RMSE ↓</th><th>MAE ↓</th><th>MAPE ↓</th><th>R² ↑</th></tr></thead>
                  <tbody>
                    {EXCHANGES.map(ex => {
                      const m = deMetrics[ex.id];
                      return (
                        <tr key={ex.id}>
                          <td><span className="font-medium" style={{ color: ex.color }}>{ex.name}</span></td>
                          <td className="font-mono">{fmt(m, 'rmse')}</td>
                          <td className="font-mono">{fmt(m, 'mae')}</td>
                          <td className="font-mono">{fmt(m, 'mape')}</td>
                          <td className="font-mono">{fmt(m, 'r2')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 className="section-title">{exInfo.name}: LSTM+Attention forecast & 3σ flags</h3>
              <div className="metric-pill-selector" style={{ marginTop: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                {EXCHANGES.map(ex => (
                  <button key={ex.id} className={`metric-pill-btn ${exchange === ex.id ? 'active' : ''}`} onClick={() => setExchange(ex.id)} style={{ fontSize: '0.8rem' }}>
                    {ex.logo} {ex.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              <div style={{ position: 'relative', background: '#fff', borderRadius: 10, padding: 12, textAlign: 'center', cursor: 'pointer' }} onClick={() => setZoomDe(true)}>
                <img src={deLstmImg} alt={`LSTM attention ${exInfo.name}`} style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain' }} />
                <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontSize: '0.72rem' }}>
                  <Maximize2 size={12} /> Zoom
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Zoom — clustering */}
      {zoom && (
        <div className="modal-backdrop" onClick={() => setZoom(false)}>
          <div className="modal-card glass-panel" style={{ maxWidth: 900, padding: '1.5rem' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{exInfo.name}: {algoInfo.label} clustering</h3>
              <button className="btn-close-modal" onClick={() => setZoom(false)}><X size={20} /></button>
            </div>
            <div style={{ background: '#fff', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <img src={clusterImg} alt={`${algoInfo.label} ${exInfo.name}`} style={{ maxWidth: '100%', maxHeight: 560, objectFit: 'contain' }} />
            </div>
          </div>
        </div>
      )}

      {/* Zoom — DE LSTM forecast */}
      {zoomDe && (
        <div className="modal-backdrop" onClick={() => setZoomDe(false)}>
          <div className="modal-card glass-panel" style={{ maxWidth: 960, padding: '1.5rem' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{exInfo.name}: LSTM+Attention forecast &amp; 3σ flags</h3>
              <button className="btn-close-modal" onClick={() => setZoomDe(false)}><X size={20} /></button>
            </div>
            <div style={{ background: '#fff', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <img src={deLstmImg} alt={`LSTM attention ${exInfo.name}`} style={{ maxWidth: '100%', maxHeight: 620, objectFit: 'contain' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
