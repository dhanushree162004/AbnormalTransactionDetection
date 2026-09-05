import React from 'react';
import { Activity, Database, Cpu, FileText, HelpCircle, Radio, Sparkles, Dna, Image as ImageIcon } from 'lucide-react';

export default function Header({ 
  activeTab, 
  onExportClick, 
  onOpenGuide, 
  isLiveStreaming, 
  setIsLiveStreaming 
}) {
  const tabTitles = {
    overview: {
      title: 'Real-Time Anomaly Intelligence Center',
      subtitle: 'Continuous multi-exchange anomaly scoring, 3-Sigma statistical baseline isolation, and forensic investigation.'
    },
    datasets: {
      title: 'Exchange Dataset & Saliency Explorer',
      subtitle: 'Multivariate feature store, Pearson & Spearman correlation analysis, and verified exchange wallet clusters.'
    },
    models: {
      title: 'Algorithm Benchmark Matrix & GRU vs LSTM Suite',
      subtitle: 'Comparative 12-algorithm evaluation, deep recurrent ablation, and hyperparameter sensitivity studies.'
    },
    'de-clustering': {
      title: 'Differential Evolution & Topological Clustering Studio',
      subtitle: 'Meta-heuristic global population optimization (`DE_abnormal_detection.py`) & unsupervised density clustering (`cluster.py`).'
    },
    'etl-gallery': {
      title: 'On-Chain ETL Pipeline & Thesis Figure Gallery',
      subtitle: 'End-to-end data ingestion telemetry (`Data/collector.py`) and publication-grade thesis research figures (`Pipeline/exchange/figure/`).'
    }
  };

  const currentTabInfo = tabTitles[activeTab] || tabTitles.overview;

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <div className="header-badge-row">
          <span className="live-status-pill">
            <span className="live-dot"></span>
            SYSTEM OPERATIONAL
          </span>
          <span className="version-pill">ETH-L1 FORENSIC CORE v2.4</span>
        </div>
        <h1 className="header-title">{currentTabInfo.title}</h1>
        <p className="header-subtitle">{currentTabInfo.subtitle}</p>
      </div>

      <div className="header-actions">
        <button 
          className="btn-guide-toggle"
          onClick={onOpenGuide}
          title="Open interactive system guide and methodology overview"
        >
          <HelpCircle size={16} />
          <span>System Guide</span>
        </button>

        <button 
          className={`btn-stream-toggle ${isLiveStreaming ? 'active' : ''}`}
          onClick={() => setIsLiveStreaming(!isLiveStreaming)}
          title="Toggle simulated live on-chain block streaming"
        >
          <Radio size={16} className={isLiveStreaming ? 'pulse' : ''} />
          <span>{isLiveStreaming ? 'Streaming Live' : 'Simulate Stream'}</span>
        </button>

        <button 
          className="btn-export-report"
          onClick={onExportClick}
          title="Generate print-ready forensic audit report"
        >
          <FileText size={16} />
          <span>Export Report</span>
          <Sparkles size={14} className="sparkle-icon" />
        </button>
      </div>
    </header>
  );
}
