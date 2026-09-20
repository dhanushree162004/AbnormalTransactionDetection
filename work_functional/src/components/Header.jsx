import React from 'react';
import { FileText, HelpCircle } from 'lucide-react';

export default function Header({ activeTab, onExportClick, onOpenGuide }) {
  const tabTitles = {
    overview: {
      title: 'Detection Overview',
      subtitle: 'Per-exchange transaction-amount forecasts and 3σ anomaly flags across the five studied exchanges.'
    },
    datasets: {
      title: 'Datasets & Correlation Analysis',
      subtitle: 'On-chain feature store, Pearson & Spearman correlation with transaction amount, important vs unimportant features, and monitored wallets.'
    },
    models: {
      title: 'Model Benchmarks',
      subtitle: 'RMSE / MAE / MAPE / R² comparison across LSTM+Attention, GRU, RNN, plain LSTM, and statistical baselines (measured from the pipeline).'
    },
    'de-clustering': {
      title: 'Differential Evolution & Clustering',
      subtitle: 'Differential Evolution hyperparameter search for the LSTM+Attention detector, and unsupervised clustering of transaction volume.'
    },
    'etl-gallery': {
      title: 'Data Pipeline & Figure Gallery',
      subtitle: 'On-chain data ingestion from Etherscan and the full set of result figures.'
    },
    'demo': {
      title: 'CryptoGuard: AML Monitoring Platform',

    }
  };

  const currentTabInfo = tabTitles[activeTab] || tabTitles.overview;

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h1 className="header-title">{currentTabInfo.title}</h1>
        <p className="header-subtitle">{currentTabInfo.subtitle}</p>
      </div>

      <div className="header-actions">
        <button
          className="btn-guide-toggle"
          onClick={onOpenGuide}
          title="Method and metric definitions"
        >
          <HelpCircle size={16} />
          <span>Method Guide</span>
        </button>

        <button
          className="btn-export-report"
          onClick={onExportClick}
          title="Generate a printable summary"
        >
          <FileText size={16} />
          <span>Export Summary</span>
        </button>
      </div>
    </header>
  );
}
