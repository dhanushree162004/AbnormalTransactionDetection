import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Activity, Database, Cpu, FileText, HelpCircle, Dna, Image as ImageIcon, Zap } from 'lucide-react';
import { AVAILABLE_MODELS } from '../data/thesisData';

export default function Sidebar({ activeTab, setActiveTab, activeModelId, onExportClick, onOpenGuide }) {
  const navigate = useNavigate();
  const currentModel = AVAILABLE_MODELS.find(m => m.id === activeModelId) || AVAILABLE_MODELS[0];

  const menuItems = [
    { id: 'overview', label: 'Detection Overview', icon: Activity },
    { id: 'datasets', label: 'Datasets & Correlation', icon: Database },
    { id: 'models', label: 'Model Benchmarks', icon: Cpu },
    { id: 'de-clustering', label: 'DE & Clustering', icon: Dna },
    { id: 'etl-gallery', label: 'Pipeline & Figures', icon: ImageIcon },
    { id: 'demo', label: 'Functional Product Demo', icon: Zap },
  ];

  return (
    <aside className="sidebar">
      <button className="sidebar-brand sidebar-brand-btn" onClick={() => navigate('/')} title="Back to home">
        <div className="brand-icon-wrapper">
          <Shield className="brand-icon" size={24} />
          <div className="brand-glow"></div>
        </div>
        <div className="brand-text">
          <h2>Exchange Anomaly Detection</h2>
          <span className="brand-subtitle">On-chain transaction-amount analysis</span>
        </div>
      </button>

      {/* Active model indicator */}
      <div className="pipeline-status-badge">
        <div className="status-indicator-dot" style={{ background: currentModel.color, boxShadow: `0 0 10px ${currentModel.color}` }}></div>
        <div className="status-info">
          <span className="status-label">Active Detection Model</span>
          <span className="status-val">{currentModel.shortName}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Navigation</div>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <div className="nav-item-left">
                <Icon size={18} className="nav-icon" />
                <span>{item.label}</span>
              </div>
              {item.badge && <span className={`nav-badge ${isActive ? 'active-badge' : ''}`}>{item.badge}</span>}
            </button>
          );
        })}

        <div className="nav-section-title" style={{ marginTop: '1.25rem' }}>Reference</div>

        <button className="nav-item-btn guide-nav-btn" onClick={onOpenGuide}>
          <div className="nav-item-left">
            <HelpCircle size={18} className="nav-icon" />
            <span>Method Guide</span>
          </div>
          <span className="nav-badge">Docs</span>
        </button>

        <button className="nav-item-btn export-nav-btn" onClick={onExportClick}>
          <div className="nav-item-left">
            <FileText size={18} className="nav-icon" />
            <span>Export Summary</span>
          </div>
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="system-meta-card">
          <div className="meta-title">Method</div>
          <div className="meta-desc">LSTM+Attention forecasting with 3σ anomaly detection; DE hyperparameter search; clustering and statistical baselines.</div>
          <div className="meta-tags">
            <span className="meta-tag">DE-LSTM</span>
            <span className="meta-tag">GRU / RNN</span>
            <span className="meta-tag">DBSCAN</span>
            <span className="meta-tag">5 exchanges</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
