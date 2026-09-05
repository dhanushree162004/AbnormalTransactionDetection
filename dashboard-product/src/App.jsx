import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewView from './components/OverviewView';
import DatasetsView from './components/DatasetsView';
import ModelAnalyticsView from './components/ModelAnalyticsView';
import DEAndClusteringView from './components/DEAndClusteringView';
import ETLAndGalleryView from './components/ETLAndGalleryView';
import TransactionInspectorModal from './components/TransactionInspectorModal';
import ExportReportModal from './components/ExportReportModal';
import SystemGuideModal from './components/SystemGuideModal';

function App() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'datasets', 'models', 'de-clustering', 'etl-gallery'
  const [activeModelId, setActiveModelId] = useState('de_lstm'); // 'de_lstm', 'gru_att', 'lstm_att', 'gru', 'lstm', 'arima'
  const [isLiveStreaming, setIsLiveStreaming] = useState(false);
  const [inspectedTransaction, setInspectedTransaction] = useState(null);
  const [isExportReportOpen, setIsExportReportOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [liveNotification, setLiveNotification] = useState(null);

  const triggerSimulatedAttack = () => {
    const exchanges = ['Binance', 'Kraken', 'Huobi'];
    const ex = exchanges[Math.floor(Math.random() * exchanges.length)];
    setLiveNotification({
      exchange: ex,
      msg: `CRITICAL ALERT: Simulated Hack/Drain detected on ${ex} Omnibus hot-wallet! Immediate 3-Sigma Outflow Spike. AI Risk Score: 0.99`,
      timestamp: new Date().toLocaleTimeString(),
      isSimulation: true
    });
    setTimeout(() => setLiveNotification(null), 8000);
  };

  // Live streaming simulation effect
  useEffect(() => {
    let interval;
    if (isLiveStreaming) {
      interval = setInterval(() => {
        const exchanges = ['Binance', 'Kraken', 'Huobi', 'KuCoin', 'Coinbase'];
        const ex = exchanges[Math.floor(Math.random() * exchanges.length)];
        const isAnom = Math.random() > 0.7;
        if (isAnom) {
          setLiveNotification({
            exchange: ex,
            msg: `3-Sigma Outflow Spike flagged on ${ex} Omnibus hot-wallet! Risk Score: ${(0.89 + Math.random() * 0.1).toFixed(2)}`,
            timestamp: new Date().toLocaleTimeString()
          });
          setTimeout(() => setLiveNotification(null), 5000);
        }
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  return (
    <div className="app-container">
      {/* Sidebar with active model */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeModelId={activeModelId}
        onExportClick={() => setIsExportReportOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Main Container */}
      <main className="main-content">
        <Header
          activeTab={activeTab}
          onExportClick={() => setIsExportReportOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
          isLiveStreaming={isLiveStreaming}
          setIsLiveStreaming={setIsLiveStreaming}
        />

        {/* Live Streaming Alert Toast */}
        {liveNotification && (
          <div className={`live-toast-alert animate-slide-down ${liveNotification.isSimulation ? 'simulation-toast' : ''}`}>
            <div className={`toast-dot ${liveNotification.isSimulation ? 'pulse-fast' : ''}`}></div>
            <div className="toast-text">
              <strong>[LIVE STREAM ALERT] {liveNotification.exchange}:</strong> {liveNotification.msg}
            </div>
            <span className="toast-time font-mono">{liveNotification.timestamp}</span>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === 'overview' && (
          <OverviewView
            onInspectTransaction={setInspectedTransaction}
            onOpenGuide={() => setIsGuideOpen(true)}
            activeModelId={activeModelId}
            setActiveModelId={setActiveModelId}
            onSimulateAttack={triggerSimulatedAttack}
          />
        )}

        {activeTab === 'datasets' && (
          <DatasetsView
            onInspectTransaction={setInspectedTransaction}
          />
        )}

        {activeTab === 'models' && (
          <ModelAnalyticsView />
        )}

        {activeTab === 'de-clustering' && (
          <DEAndClusteringView />
        )}

        {activeTab === 'etl-gallery' && (
          <ETLAndGalleryView />
        )}
      </main>

      {/* Modals */}
      {inspectedTransaction && (
        <TransactionInspectorModal
          transaction={inspectedTransaction}
          onClose={() => setInspectedTransaction(null)}
        />
      )}

      {isExportReportOpen && (
        <ExportReportModal
          onClose={() => setIsExportReportOpen(false)}
        />
      )}

      {isGuideOpen && (
        <SystemGuideModal
          onClose={() => setIsGuideOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
