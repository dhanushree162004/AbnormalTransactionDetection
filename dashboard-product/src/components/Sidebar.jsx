import React from 'react';
import { Shield, Activity, Database, Cpu, FileText, HelpCircle, Sparkles, Layers, Dna, Image as ImageIcon } from 'lucide-react';
import { AVAILABLE_MODELS } from '../data/thesisData';

export default function Sidebar({ activeTab, setActiveTab, activeModelId, onExportClick, onOpenGuide }) {
  const currentModel = AVAILABLE_MODELS.find(m => m.id === activeModelId) || AVAILABLE_MODELS[0];

  const menuItems = [
    { id: 'overview', label: 'Command Center', icon: Activity, badge: 'Live 3-Sigma' },
    { id: 'datasets', label: 'Exchange Datasets', icon: Database, badge: '5 Exchanges' },
    { id: 'models', label: 'Model Benchmarks', icon: Cpu, badge: 'GRU & LSTM' },
    { id: 'de-clustering', label: 'DE & Clustering Studio', icon: Dna, badge: 'Optimization' },
    { id: 'etl-gallery', label: 'ETL & Thesis Gallery', icon: ImageIcon, badge: 'Artifacts' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon-wrapper">
          <Shield className="brand-icon" size={24} />
          <div className="brand-glow"></div>
        </div>
        <div className="brand-text">
          <h2>CryptoGuard</h2>
          <span className="brand-subtitle">Enterprise Anomaly Intelligence</span>
        </div>
      </div>

      {/* Dynamic Active Model Badge */}
      <div className="pipeline-status-badge">
        <div className="status-indicator-dot pulse" style={{ background: currentModel.color, boxShadow: `0 0 10px ${currentModel.color}` }}></div>
        <div className="status-info">
          <span className="status-label">Active Detection Core</span>
          <span className="status-val">{currentModel.shortName}</span>
        </div>
        <span className="badge-tag" style={{ background: `${currentModel.color}22`, color: currentModel.color, borderColor: `${currentModel.color}55` }}>
          {(currentModel.f1Score * 100).toFixed(1)}% F1
        </span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Platform Navigation</div>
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

        <div className="nav-section-title" style={{ marginTop: '1.25rem' }}>Forensics & Knowledge</div>
        
        <button className="nav-item-btn guide-nav-btn" onClick={onOpenGuide}>
          <div className="nav-item-left">
            <HelpCircle size={18} className="nav-icon" />
            <span>How It Works & Guide</span>
          </div>
          <span className="nav-badge">Docs</span>
        </button>

        <button className="nav-item-btn export-nav-btn" onClick={onExportClick}>
          <div className="nav-item-left">
            <FileText size={18} className="nav-icon" />
            <span>Executive Audit Report</span>
          </div>
          <span className="nav-badge glow-badge">PDF</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="system-meta-card">
          <div className="meta-title">Enterprise System Specifications</div>
          <div className="meta-desc">Comparative Deep Recurrent (GRU / LSTM) & Meta-Heuristic Detection</div>
          <div className="meta-tags">
            <span className="meta-tag">DE-LSTM</span>
            <span className="meta-tag">GRU / LSTM</span>
            <span className="meta-tag">DBSCAN</span>
            <span className="meta-tag">5 Exchanges</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
