import React, { useState } from 'react';
import { HashRouter, Routes, Route, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewView from './components/OverviewView';
import DatasetsView from './components/DatasetsView';
import ModelAnalyticsView from './components/ModelAnalyticsView';
import DEAndClusteringView from './components/DEAndClusteringView';
import ETLAndGalleryView from './components/ETLAndGalleryView';
import ExportReportModal from './components/ExportReportModal';
import SystemGuideModal from './components/SystemGuideModal';
import LandingPage from './components/LandingPage';
import FunctionalDemoView from './components/FunctionalDemoView';

const TABS = ['overview', 'datasets', 'models', 'de-clustering', 'etl-gallery', 'demo'];

// Home route ("/") — landing page. Entering navigates to the findings route.
function Home() {
  const navigate = useNavigate();
  const enter = (targetTab) => {
    const tab = typeof targetTab === 'string' ? targetTab : 'overview';
    navigate(`/findings?tab=${tab}`);
  };
  return <LandingPage onEnter={enter} />;
}

// Findings route ("/findings") — the full analysis dashboard.
function Findings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = TABS.includes(tabParam) ? tabParam : 'overview';

  const [activeModelId, setActiveModelId] = useState('de_lstm');
  const [isExportReportOpen, setIsExportReportOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const setActiveTab = (tab) => {
    setSearchParams(tab === 'overview' ? {} : { tab });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="app-container app-enter">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeModelId={activeModelId}
        onExportClick={() => setIsExportReportOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      <main className="main-content">
        <Header
          activeTab={activeTab}
          onExportClick={() => setIsExportReportOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
        />

        {activeTab === 'overview' && (
          <OverviewView activeModelId={activeModelId} setActiveModelId={setActiveModelId} />
        )}
        {activeTab === 'datasets' && <DatasetsView />}
        {activeTab === 'models' && <ModelAnalyticsView />}
        {activeTab === 'de-clustering' && <DEAndClusteringView />}
        {activeTab === 'etl-gallery' && <ETLAndGalleryView />}
        {activeTab === 'demo' && <FunctionalDemoView />}
      </main>

      {isExportReportOpen && <ExportReportModal onClose={() => setIsExportReportOpen(false)} />}
      {isGuideOpen && <SystemGuideModal onClose={() => setIsGuideOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/findings" element={<Findings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
