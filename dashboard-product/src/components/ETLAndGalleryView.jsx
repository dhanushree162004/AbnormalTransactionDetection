import React, { useState } from 'react';
import { 
  Database, Image as ImageIcon, Cpu, Layers, ArrowRight, 
  CheckCircle2, RefreshCw, Radio, HardDrive, Filter, Maximize2, X, Download, ShieldCheck, Sparkles
} from 'lucide-react';
import { EXCHANGES, THESIS_FIGURES_MANIFEST } from '../data/thesisData';

export default function ETLAndGalleryView() {
  const [activeTab, setActiveTab] = useState('pipeline'); // 'pipeline', 'gallery'
  const [selectedGalleryCat, setSelectedGalleryCat] = useState('all'); // 'all', 'clustering', 'deep_learning', 'baselines', 'parameters', 'anomalies'
  const [zoomedFigure, setZoomedFigure] = useState(null);

  // Live ETL Simulation Telemetry
  const [currentBlock, setCurrentBlock] = useState(19845210);
  const [gasPriceGwei, setGasPriceGwei] = useState(24.5);

  const filteredFigures = selectedGalleryCat === 'all'
    ? THESIS_FIGURES_MANIFEST
    : THESIS_FIGURES_MANIFEST.filter(f => f.category === selectedGalleryCat);

  const galleryCategories = [
    { id: 'all', label: 'All Artifacts', count: THESIS_FIGURES_MANIFEST.length },
    { id: 'clustering', label: 'Clustering Topologies', count: 4 },
    { id: 'deep_learning', label: 'GRU & LSTM Attention', count: 3 },
    { id: 'baselines', label: 'Traditional Baselines', count: 3 },
    { id: 'parameters', label: 'Parameter Sensitivity', count: 3 },
    { id: 'anomalies', label: '3-Sigma Anomaly Plots', count: 1 }
  ];

  return (
    <div className="view-container">
      {/* Top Header Panel */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
                <Database size={12} /> Ingestion & Publication Artifacts
              </span>
              <span className="badge success">End-to-End Thesis Artifacts</span>
            </div>
            <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
              On-Chain ETL Pipeline & Research Figure Gallery
            </h2>
            <p className="section-desc">
              Inspect the raw data ingestion engine (`Data/collector.py`, `Data/etherscan.py`) and browse publication-grade thesis figures (`Pipeline/exchange/figure/`).
            </p>
          </div>

          <div className="dataset-subtabs-row" style={{ border: 'none', padding: 0 }}>
            <button
              className={`subtab-btn ${activeTab === 'pipeline' ? 'active' : ''}`}
              onClick={() => setActiveTab('pipeline')}
              style={{ background: activeTab === 'pipeline' ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: activeTab === 'pipeline' ? '#93c5fd' : 'inherit' }}
            >
              <HardDrive size={16} /> On-Chain ETL Ingestion Architecture
            </button>
            <button
              className={`subtab-btn ${activeTab === 'gallery' ? 'active' : ''}`}
              onClick={() => setActiveTab('gallery')}
              style={{ background: activeTab === 'gallery' ? 'rgba(16, 185, 129, 0.2)' : 'transparent', color: activeTab === 'gallery' ? '#34d399' : 'inherit' }}
            >
              <ImageIcon size={16} /> Empirical Figure Gallery ({THESIS_FIGURES_MANIFEST.length})
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ON-CHAIN ETL PIPELINE ARCHITECTURE */}
      {activeTab === 'pipeline' && (
        <div className="view-container">
          {/* Live Ingestion Telemetry Bar */}
          <div className="kpi-grid">
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
                <Radio size={22} />
              </div>
              <div className="kpi-content">
                <span className="kpi-label">Ethereum L1 Sync Block</span>
                <div className="kpi-value font-mono">#{currentBlock.toLocaleString()}</div>
                <div className="kpi-subtext positive"><CheckCircle2 size={12} /> Etherscan V2 Connected</div>
              </div>
            </div>

            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                <HardDrive size={22} />
              </div>
              <div className="kpi-content">
                <span className="kpi-label">Monitored Exchange Wallets</span>
                <div className="kpi-value font-mono text-success">5 Exchanges</div>
                <div className="kpi-subtext positive">Binance, Kraken, Huobi, KuCoin, Coinbase</div>
              </div>
            </div>

            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>
                <Cpu size={22} />
              </div>
              <div className="kpi-content">
                <span className="kpi-label">Ethereum Spot Gas Base</span>
                <div className="kpi-value font-mono" style={{ color: '#c084fc' }}>{gasPriceGwei} Gwei</div>
                <div className="kpi-subtext neutral">GasLimit: 30,000,000</div>
              </div>
            </div>

            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                <RefreshCw size={22} />
              </div>
              <div className="kpi-content">
                <span className="kpi-label">Pipeline Extraction Rate</span>
                <div className="kpi-value font-mono" style={{ color: '#fbbf24' }}>24h Daily Batch</div>
                <div className="kpi-subtext positive">86,400s Cron Scheduler</div>
              </div>
            </div>
          </div>

          {/* 5-Stage End-to-End Pipeline Visualization */}
          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 className="section-title">5-Stage Data Engineering & Tensor Preprocessing Workflow</h3>
            <p className="section-desc">
              Visual representation of scripts in <code>Data/collector.py</code>, <code>Data/etherscan.py</code>, and <code>Pipeline/preprocess.py</code>.
            </p>

            <div className="pipeline-flow-steps" style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div className="flow-step-box" style={{ background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
                <span className="step-num">Stage 1: Raw Ingestion</span>
                <span className="step-heading">Etherscan V2 API Stream</span>
                <span className="step-desc">
                  Calls <code>txlist</code>, <code>tokentx</code>, and <code>txlistinternal</code> for target omnibus wallet clusters.
                </span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">etherscan.py</span>
                  <span className="meta-tag">Web3 Logs</span>
                </div>
              </div>

              <div className="flow-step-box" style={{ background: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                <span className="step-num">Stage 2: Parsing & Aggregation</span>
                <span className="step-heading">Omnibus Tagging</span>
                <span className="step-desc">
                  Cross-references <code>Data/wallets.json</code> to separate cold reserves from hot transaction routing nodes.
                </span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">wallets.json</span>
                  <span className="meta-tag">build_dataset.py</span>
                </div>
              </div>

              <div className="flow-step-box" style={{ background: 'rgba(168, 85, 247, 0.05)', borderColor: 'rgba(168, 85, 247, 0.2)' }}>
                <span className="step-num">Stage 3: Feature Engineering</span>
                <span className="step-heading">15-Feature Matrix</span>
                <span className="step-desc">
                  Computes 24h USD volumes, gas expenditure, and counterparty entropy.
                </span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">preprocess.py</span>
                  <span className="meta-tag">15 Variables</span>
                </div>
              </div>

              <div className="flow-step-box" style={{ background: 'rgba(245, 158, 11, 0.05)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                <span className="step-num">Stage 4: Normalization</span>
                <span className="step-heading">MinMax Scaling [0, 1]</span>
                <span className="step-desc">
                  Transforms heavy-tailed multivariate features to eliminate scaling bias across disparate variable scales.
                </span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">MinMaxScaler</span>
                  <span className="meta-tag">Stationarity</span>
                </div>
              </div>

              <div className="flow-step-box alert-box">
                <span className="step-num">Stage 5: Tensor Framing</span>
                <span className="step-heading">3D Sliding Window</span>
                <span className="step-desc">
                  Segments series into 7-day lookbacks: <code>shape = [Batch, 7, 15]</code> for recurrent GRU / LSTM training.
                </span>
                <div className="meta-tags" style={{ marginTop: 8 }}>
                  <span className="meta-tag">seq_len=7</span>
                  <span className="meta-tag">3D Tensor</span>
                </div>
              </div>
            </div>
          </div>

          {/* Code Execution Specs Card */}
          <div className="subtab-content-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 className="section-title">Ingestion Scripts & Architecture</h3>
              <div className="specs-list" style={{ marginTop: '1rem' }}>
                <div className="spec-item">
                  <span className="spec-label">Data Collector Script</span>
                  <span className="spec-val font-mono">Data/collector.py</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">API Gateway Module</span>
                  <span className="spec-val font-mono">Data/etherscan.py</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Automated Cron Scheduler</span>
                  <span className="spec-val font-mono">Data/scheduler.py</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Dataset Builder & Normalizer</span>
                  <span className="spec-val font-mono">Data/build_dataset.py</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Verified Wallet Registries</span>
                  <span className="spec-val font-mono">Data/wallets.json</span>
                </div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 className="section-title">ETL Mathematical Operations</h3>
              <div className="specs-list" style={{ marginTop: '1rem' }}>
                <div className="spec-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="spec-label">Gas Fee Spent</span>
                  <span className="spec-val font-mono" style={{ color: '#34d399', fontSize: '0.82rem' }}>
                    Multiplies gas used by gas price in Ethereum
                  </span>
                </div>
                <div className="spec-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="spec-label">MinMax Normalization</span>
                  <span className="spec-val font-mono" style={{ color: '#60a5fa', fontSize: '0.82rem' }}>
                    Scales all variables between 0 and 1
                  </span>
                </div>
                <div className="spec-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="spec-label">Anomaly Injection</span>
                  <span className="spec-val font-mono" style={{ color: '#f87171', fontSize: '0.82rem' }}>
                    Threshold set at 3 standard deviations
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PUBLICATION-GRADE THESIS FIGURE GALLERY */}
      {activeTab === 'gallery' && (
        <div className="view-container">
          {/* Gallery Category Filter Bar */}
          <div className="glass-panel" style={{ padding: '1rem 1.5rem' }}>
            <div className="metric-pill-selector" style={{ justifyContent: 'flex-start', gap: 8 }}>
              {galleryCategories.map(cat => (
                <button
                  key={cat.id}
                  className={`metric-pill-btn ${selectedGalleryCat === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedGalleryCat(cat.id)}
                  style={{ fontSize: '0.85rem', padding: '8px 14px' }}
                >
                  <span>{cat.label}</span>
                  <span className="badge-tag" style={{ marginLeft: 6, fontSize: '0.65rem' }}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Image Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {filteredFigures.map(fig => (
              <div
                key={fig.id}
                className="glass-panel"
                style={{ padding: '1rem', cursor: 'pointer', transition: 'all 0.2s ease', overflow: 'hidden' }}
                onClick={() => setZoomedFigure(fig)}
              >
                <div style={{ position: 'relative', height: 200, borderRadius: 10, overflow: 'hidden', background: '#0b101e', marginBottom: 12 }}>
                  <img
                    src={fig.img}
                    alt={fig.title}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    onError={(e) => {
                      // Fallback placeholder if image not yet loaded
                      e.target.style.display = 'none';
                    }}
                  />
                  <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', gap: 4, color: '#ffffff', fontSize: '0.7rem' }}>
                    <Maximize2 size={12} /> Inspect
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: '#ffffff' }}>{fig.title}</h4>
                  <span className="badge neutral text-xs">{fig.exchange}</span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{fig.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Zoom Modal for Figure Inspection */}
      {zoomedFigure && (
        <div className="modal-backdrop" onClick={() => setZoomedFigure(null)}>
          <div className="modal-card glass-panel" style={{ maxWidth: 850, padding: '1.75rem' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="badge success">{zoomedFigure.category.toUpperCase()} ARTIFACT</span>
                <h3 className="modal-title" style={{ marginTop: 4 }}>{zoomedFigure.title}</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setZoomedFigure(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ background: '#070a12', borderRadius: 12, padding: 16, textAlign: 'center', marginBottom: 16 }}>
              <img
                src={zoomedFigure.img}
                alt={zoomedFigure.title}
                style={{ maxWidth: '100%', maxHeight: 450, objectFit: 'contain', borderRadius: 8 }}
              />
            </div>

            <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
              <h5 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#93c5fd', marginBottom: 4 }}>
                Scientific Dissertation Commentary
              </h5>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {zoomedFigure.desc}
              </p>
            </div>

            <div className="modal-footer" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => setZoomedFigure(null)}>Close Viewer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
