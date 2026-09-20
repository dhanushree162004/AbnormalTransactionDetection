import React, { useState, useMemo } from 'react';
import { Image as ImageIcon, HardDrive, Maximize2, X } from 'lucide-react';
import FIGURES from '../data/figures.json';
import { EXCHANGES } from '../data/thesisData';

const CATEGORIES = [
  { id: 'all', label: 'All Figures' },
  { id: 'anomalies', label: '3σ Anomaly Detection' },
  { id: 'deep_learning', label: 'Deep Learning' },
  { id: 'baselines', label: 'Baselines' },
  { id: 'parameters', label: 'Parameter Sensitivity' },
  { id: 'clustering', label: 'Clustering' },
];

export default function ETLAndGalleryView() {
  const [activeTab, setActiveTab] = useState('gallery'); // 'gallery', 'pipeline'
  const [cat, setCat] = useState('all');
  const [exchange, setExchange] = useState('all');
  const [zoomed, setZoomed] = useState(null);

  const catCounts = useMemo(() => {
    const c = { all: FIGURES.length };
    for (const f of FIGURES) c[f.category] = (c[f.category] || 0) + 1;
    return c;
  }, []);

  const figures = useMemo(() => FIGURES.filter(f =>
    (cat === 'all' || f.category === cat) &&
    (exchange === 'all' || f.exchangeId === exchange)
  ), [cat, exchange]);

  return (
    <div className="view-container">
      {/* Header */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
              Data Pipeline & Figure Gallery
            </h2>
            <p className="section-desc">
              On-chain data ingestion from Etherscan and every result figure produced by the pipeline.
            </p>
          </div>
          <div className="dataset-subtabs-row" style={{ border: 'none', padding: 0 }}>
            <button
              className={`subtab-btn ${activeTab === 'gallery' ? 'active' : ''}`}
              onClick={() => setActiveTab('gallery')}
              style={{ background: activeTab === 'gallery' ? 'rgba(16, 185, 129, 0.2)' : 'transparent', color: activeTab === 'gallery' ? '#34d399' : 'inherit' }}
            >
              <ImageIcon size={16} /> Figure Gallery ({FIGURES.length})
            </button>
            <button
              className={`subtab-btn ${activeTab === 'pipeline' ? 'active' : ''}`}
              onClick={() => setActiveTab('pipeline')}
              style={{ background: activeTab === 'pipeline' ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: activeTab === 'pipeline' ? '#93c5fd' : 'inherit' }}
            >
              <HardDrive size={16} /> Data Pipeline
            </button>
          </div>
        </div>
      </div>

      {/* GALLERY */}
      {activeTab === 'gallery' && (
        <div className="view-container">
          <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="metric-pill-selector" style={{ justifyContent: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
              {CATEGORIES.map(c => (
                <button
                  key={c.id}
                  className={`metric-pill-btn ${cat === c.id ? 'active' : ''}`}
                  onClick={() => setCat(c.id)}
                  style={{ fontSize: '0.85rem', padding: '8px 14px' }}
                >
                  <span>{c.label}</span>
                  <span className="badge-tag" style={{ marginLeft: 6, fontSize: '0.65rem' }}>{catCounts[c.id] || 0}</span>
                </button>
              ))}
            </div>

            <div className="metric-pill-selector" style={{ gap: 6 }}>
              <button className={`metric-pill-btn ${exchange === 'all' ? 'active' : ''}`} onClick={() => setExchange('all')} style={{ fontSize: '0.8rem' }}>All</button>
              {EXCHANGES.map(ex => (
                <button key={ex.id} className={`metric-pill-btn ${exchange === ex.id ? 'active' : ''}`} onClick={() => setExchange(ex.id)} style={{ fontSize: '0.8rem' }}>
                  {ex.logo} {ex.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {figures.map(fig => (
              <div
                key={fig.id}
                className="glass-panel"
                style={{ padding: '1rem', cursor: 'pointer', overflow: 'hidden' }}
                onClick={() => setZoomed(fig)}
              >
                <div style={{ position: 'relative', height: 190, borderRadius: 10, overflow: 'hidden', background: '#ffffff', marginBottom: 12 }}>
                  <img src={fig.img} alt={fig.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontSize: '0.7rem' }}>
                    <Maximize2 size={12} /> Zoom
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>{fig.title}</h4>
                  <span className="badge neutral text-xs">{fig.categoryLabel}</span>
                </div>
              </div>
            ))}
          </div>
          {figures.length === 0 && (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No figures for this filter.</div>
          )}
        </div>
      )}

      {/* PIPELINE */}
      {activeTab === 'pipeline' && (
        <div className="view-container">
          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 className="section-title">Data Collection & Preprocessing</h3>
            <p className="section-desc">
              On-chain transaction records are collected for each exchange’s wallets, aggregated into daily feature series, and reduced to correlation-selected core features before modeling.
            </p>

            <div className="pipeline-flow-steps" style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div className="flow-step-box" style={{ background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
                <span className="step-num">Stage 1</span>
                <span className="step-heading">On-Chain Collection</span>
                <span className="step-desc">Native and ERC-20 transactions pulled from Etherscan for labeled exchange addresses.</span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">Etherscan API</span>
                </div>
              </div>
              <div className="flow-step-box" style={{ background: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                <span className="step-num">Stage 2</span>
                <span className="step-heading">Aggregation</span>
                <span className="step-desc">Per-address records accumulated by day into one series per exchange.</span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">daily series</span>
                </div>
              </div>
              <div className="flow-step-box" style={{ background: 'rgba(168, 85, 247, 0.05)', borderColor: 'rgba(168, 85, 247, 0.2)' }}>
                <span className="step-num">Stage 3</span>
                <span className="step-heading">Feature Series</span>
                <span className="step-desc">Up to 18 on-chain factors; the forecast target is the daily transaction amount.</span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">18 factors</span>
                </div>
              </div>
              <div className="flow-step-box" style={{ background: 'rgba(245, 158, 11, 0.05)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                <span className="step-num">Stage 4</span>
                <span className="step-heading">Correlation Selection</span>
                <span className="step-desc">Pearson &amp; Spearman select the core factors (|r| ≥ τ ∩ |ρ| ≥ τ).</span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">important vs unimportant</span>
                </div>
              </div>
              <div className="flow-step-box">
                <span className="step-num">Stage 5</span>
                <span className="step-heading">Sequence Framing</span>
                <span className="step-desc">MinMax scaling and a 10-day sliding window; 80% train / 20% test.</span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">seq_len = 10</span>
                  <span className="meta-tag">MinMax scaling</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 className="section-title">Pipeline stages</h3>
            <div className="specs-list" style={{ marginTop: '1rem' }}>
              <div className="spec-item"><span className="spec-label">Data source</span><span className="spec-val font-mono">Etherscan API (Ethereum L1)</span></div>
              <div className="spec-item"><span className="spec-label">Coverage</span><span className="spec-val font-mono">5 exchanges · 2015–2021</span></div>
              <div className="spec-item"><span className="spec-label">Feature selection</span><span className="spec-val font-mono">Pearson &amp; Spearman</span></div>
              <div className="spec-item"><span className="spec-label">Target</span><span className="spec-val font-mono">daily transaction amount (USD)</span></div>
              <div className="spec-item"><span className="spec-label">Framing</span><span className="spec-val font-mono">10-day window · 80/20 split</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Zoom modal */}
      {zoomed && (
        <div className="modal-backdrop" onClick={() => setZoomed(null)}>
          <div className="modal-card glass-panel" style={{ maxWidth: 900, padding: '1.75rem' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="badge neutral">{zoomed.categoryLabel} · {zoomed.exchange}</span>
                <h3 className="modal-title" style={{ marginTop: 4 }}>{zoomed.title}</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setZoomed(null)}><X size={20} /></button>
            </div>
            <div style={{ background: '#ffffff', borderRadius: 12, padding: 16, textAlign: 'center', marginBottom: 12 }}>
              <img src={zoomed.img} alt={zoomed.title} style={{ maxWidth: '100%', maxHeight: 520, objectFit: 'contain' }} />
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{zoomed.desc}</p>
          </div>
        </div>
      )}
    </div>
  );
}
