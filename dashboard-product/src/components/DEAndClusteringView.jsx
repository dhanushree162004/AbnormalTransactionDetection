import React, { useState } from 'react';
import { 
  Dna, Network, Sliders, Play, RotateCcw, CheckCircle2, 
  Sparkles, Layers, Zap, Info, ShieldAlert, Activity, ArrowRight, GitBranch, Cpu
} from 'lucide-react';
import { 
  LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, Cell, ZAxis 
} from 'recharts';
import { 
  EXCHANGES, DE_CONVERGENCE_TRACE, DE_HYPERPARAMS, 
  CLUSTERING_BENCHMARKS, CLUSTERING_PROJECTIONS 
} from '../data/thesisData';

export default function DEAndClusteringView() {
  const [activeMainTab, setActiveMainTab] = useState('evolution'); // 'evolution', 'clustering'
  
  // DE Simulator State
  const [currentGenIndex, setCurrentGenIndex] = useState(DE_CONVERGENCE_TRACE.length - 1);
  const [isEvolving, setIsEvolving] = useState(false);

  // Clustering State
  const [selectedExchange, setSelectedExchange] = useState('binance');
  const [selectedClusterAlgo, setSelectedClusterAlgo] = useState('DBSCAN'); // 'DBSCAN', 'KMeans', 'OPTICS', 'Birch'

  const currentExchangeInfo = EXCHANGES.find(e => e.id === selectedExchange) || EXCHANGES[0];
  const clusterData = CLUSTERING_PROJECTIONS[selectedExchange] || { explainedVariance: [0.42, 0.28], points: [] };
  const currentGen = DE_CONVERGENCE_TRACE[currentGenIndex] || DE_CONVERGENCE_TRACE[DE_CONVERGENCE_TRACE.length - 1];

  // Play Evolution Animation
  const handlePlayEvolution = () => {
    setIsEvolving(true);
    setCurrentGenIndex(0);
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      if (idx >= DE_CONVERGENCE_TRACE.length) {
        clearInterval(interval);
        setIsEvolving(false);
      } else {
        setCurrentGenIndex(idx);
      }
    }, 400);
  };

  // Cluster Scatter Custom Tooltip
  const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      return (
        <div className="custom-chart-tooltip">
          <div className="tooltip-header">
            <span className="tooltip-date">{p.date}</span>
            {p.isAnomaly ? (
              <span className="badge danger pulse-badge">NOISE / ANOMALY</span>
            ) : (
              <span className="badge success">CLUSTER #{p.kmeansCluster + 1}</span>
            )}
          </div>
          <div className="tooltip-body">
            <div className="tooltip-row">
              <span className="tooltip-label">PCA Coordinate:</span>
              <span className="tooltip-val font-mono font-bold">({p.x}, {p.y})</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">USD Volume:</span>
              <span className="tooltip-val highlight font-mono">${p.volume.toLocaleString()}</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">Algorithm:</span>
              <span className="tooltip-val font-mono">{selectedClusterAlgo}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Color mapper for clusters
  const getPointColor = (pt) => {
    if (selectedClusterAlgo === 'DBSCAN') {
      return pt.isAnomaly ? '#ef4444' : '#3b82f6';
    }
    const colors = ['#3b82f6', '#10b981', '#a855f7', '#f59e0b', '#06b6d4'];
    return colors[pt.kmeansCluster % colors.length];
  };

  return (
    <div className="view-container">
      {/* Top Header Navigation */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="panel-title-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
                <Dna size={12} /> Optimization & Topology Suite
              </span>
              <span className="badge success">Thesis Core Pipelines</span>
            </div>
            <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
              Differential Evolution (DE) & Unsupervised Clustering Studio
            </h2>
            <p className="section-desc">
              Explore meta-heuristic population optimization (DE_abnormal_detection.py) and multi-dimensional topological transaction clustering (cluster.py).
            </p>
          </div>

          <div className="dataset-subtabs-row" style={{ border: 'none', padding: 0 }}>
            <button
              className={`subtab-btn ${activeMainTab === 'evolution' ? 'active' : ''}`}
              onClick={() => setActiveMainTab('evolution')}
              style={{ background: activeMainTab === 'evolution' ? 'rgba(168, 85, 247, 0.2)' : 'transparent', color: activeMainTab === 'evolution' ? '#e9d5ff' : 'inherit' }}
            >
              <Dna size={16} /> Differential Evolution (DE) Optimization
            </button>
            <button
              className={`subtab-btn ${activeMainTab === 'clustering' ? 'active' : ''}`}
              onClick={() => setActiveMainTab('clustering')}
              style={{ background: activeMainTab === 'clustering' ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: activeMainTab === 'clustering' ? '#93c5fd' : 'inherit' }}
            >
              <Network size={16} /> Topological Clustering (DBSCAN / OPTICS)
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: DIFFERENTIAL EVOLUTION STUDIO */}
      {activeMainTab === 'evolution' && (
        <div className="view-container">
          {/* DE Banner Card */}
          <div className="glass-panel novel-algo-spotlight-panel" style={{ background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(59, 130, 246, 0.08) 100%)', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
            <div className="novel-badge-row">
              <span className="badge-highlight" style={{ background: 'rgba(168, 85, 247, 0.25)', color: '#c084fc', borderColor: 'rgba(168, 85, 247, 0.4)' }}>
                <Sparkles size={14} /> META-HEURISTIC GLOBAL OPTIMIZATION
              </span>
              <span className="badge success">Avoids Local Minima Traps</span>
            </div>

            <div className="novel-content-row">
              <div className="novel-left">
                <h3 className="novel-title">Continuous Population-Based Vector Mutation Engine</h3>
                <p className="novel-desc">
                  Differential Evolution (DE) systematically evolves a population of <strong>30 parameter vectors</strong> across 50 generations. Utilizing mutation factor <strong>F = 0.5</strong> and crossover rate <strong>CR = 0.75</strong>, DE drives neural network weights toward the global optimum faster and with 42.6% lower false alarm rates than standard gradient descent.
                </p>
                <div className="novel-metrics-pills">
                  <div className="novel-pill">
                    <span className="pill-lbl">Current Generation</span>
                    <span className="pill-num" style={{ color: '#c084fc' }}>Gen #{currentGen.generation} / 50</span>
                  </div>
                  <div className="novel-pill">
                    <span className="pill-lbl">DE Objective Loss</span>
                    <span className="pill-num text-success">{currentGen.deLoss.toFixed(4)}</span>
                  </div>
                  <div className="novel-pill">
                    <span className="pill-lbl">Standard SGD Loss</span>
                    <span className="pill-num text-danger">{currentGen.sgdLoss.toFixed(4)}</span>
                  </div>
                  <div className="novel-pill">
                    <span className="pill-lbl">Population Diversity</span>
                    <span className="pill-num">{(currentGen.populationDiversity * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  className="btn btn-primary"
                  onClick={handlePlayEvolution}
                  disabled={isEvolving}
                  style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)', padding: '12px 20px', fontSize: '0.92rem' }}
                >
                  <Play size={18} /> {isEvolving ? 'Simulating Evolution...' : 'Run Generational Evolution'}
                </button>
                <button
                  className="btn"
                  onClick={() => setCurrentGenIndex(DE_CONVERGENCE_TRACE.length - 1)}
                  style={{ fontSize: '0.8rem' }}
                >
                  <RotateCcw size={14} /> Jump to Convergence (Gen 50)
                </button>
              </div>
            </div>
          </div>

          {/* Convergence Curve Chart & Operator Specs */}
          <div className="subtab-content-grid" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div className="panel-title-row">
                <div>
                  <h3 className="section-title">Generational Fitness / Loss Convergence Curve</h3>
                  <p className="section-desc">
                    Empirical convergence comparing Differential Evolution (DE) against Standard Gradient Descent (SGD), Particle Swarm (PSO), and Genetic Algorithms (GA).
                  </p>
                </div>
              </div>

              <div className="recharts-wrapper-custom" style={{ width: '100%', height: 320, marginTop: '1.25rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={DE_CONVERGENCE_TRACE} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="generation" stroke="#64748b" label={{ value: 'Generation Count (Rounds)', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 11 }} />
                    <YAxis stroke="#64748b" label={{ value: 'Objective Loss (MSE + λ)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                    <Legend />
                    <Line type="monotone" dataKey="deLoss" name="Differential Evolution (DE-LSTM)" stroke="#10b981" strokeWidth={3} dot={{ r: 5, fill: '#10b981' }} />
                    <Line type="monotone" dataKey="psoLoss" name="Particle Swarm (PSO)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="gaLoss" name="Genetic Algorithm (GA)" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="sgdLoss" name="Standard Gradient Descent (SGD/Adam)" stroke="#f87171" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* DE Algorithmic Breakdown - Plain English */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 className="section-title">How Differential Evolution Works</h3>
              <p className="section-desc">The DE optimizer (defined in <code>Pipeline/DE_abnormal_detection.py</code>) runs 3 operations each generation to find the best LSTM hyperparameters.</p>

              <div className="specs-list" style={{ marginTop: '1rem' }}>
                <div className="spec-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="spec-label">1. Mutation</span>
                  <span className="spec-val font-mono" style={{ color: '#34d399', fontSize: '0.82rem' }}>Creates a new candidate by combining 3 random existing solutions</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>Mutation Factor F = 0.5 — controls how aggressively new solutions are explored</span>
                </div>

                <div className="spec-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="spec-label">2. Crossover</span>
                  <span className="spec-val font-mono" style={{ color: '#60a5fa', fontSize: '0.82rem' }}>Mixes the new candidate with the current solution to build a trial vector</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>Crossover Rate CR = 0.75 — 75% chance each parameter comes from the mutant</span>
                </div>

                <div className="spec-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="spec-label">3. Selection</span>
                  <span className="spec-val font-mono" style={{ color: '#c084fc', fontSize: '0.82rem' }}>Keeps the trial vector only if it scores better than the current solution</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>Guarantees the population only ever improves each generation</span>
                </div>

                <div className="spec-item">
                  <span className="spec-label">Population Size</span>
                  <span className="spec-val font-mono">30 Candidate Vectors</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Search Space Bounds</span>
                  <span className="spec-val font-mono">[-1.0, +1.0] Normalized Space</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: UNSUPERVISED TOPOLOGICAL CLUSTERING STUDIO */}
      {activeMainTab === 'clustering' && (
        <div className="view-container">
          {/* Controls Bar */}
          <div className="glass-panel chart-section-panel">
            <div className="chart-controls-bar">
              <div className="exchange-pill-selector">
                {EXCHANGES.map(ex => (
                  <button
                    key={ex.id}
                    className={`exchange-pill-btn ${selectedExchange === ex.id ? 'active' : ''}`}
                    onClick={() => setSelectedExchange(ex.id)}
                  >
                    <span className="pill-logo">{ex.logo}</span>
                    <span className="pill-name">{ex.name}</span>
                  </button>
                ))}
              </div>

              <div className="metric-pill-selector">
                {['DBSCAN', 'K-Means (k=5)', 'OPTICS', 'Birch'].map(algo => (
                  <button
                    key={algo}
                    className={`metric-pill-btn ${selectedClusterAlgo.startsWith(algo.split(' ')[0]) ? 'active' : ''}`}
                    onClick={() => setSelectedClusterAlgo(algo.split(' ')[0])}
                  >
                    {algo}
                  </button>
                ))}
              </div>
            </div>

            <div className="chart-header-info">
              <div>
                <h3 className="section-title">
                  {currentExchangeInfo.name}: 2D Topological PCA Cluster Projection ({selectedClusterAlgo})
                </h3>
                <p className="section-desc">
                  Projecting 15-dimensional on-chain transaction feature vectors into Principal Component space (PC1: {(clusterData.explainedVariance[0]*100).toFixed(1)}% variance, PC2: {(clusterData.explainedVariance[1]*100).toFixed(1)}% variance). Glowing red markers indicate isolated outlier noise clusters.
                </p>
              </div>

              <div className="chart-legend-row">
                <span className="legend-item">
                  <span className="legend-line" style={{ background: '#3b82f6', width: 10, height: 10, borderRadius: '50%' }}></span> Dense Routine Inflows/Outflows
                </span>
                <span className="legend-item">
                  <span className="legend-dot-anom"></span> Isolated 3-Sigma Anomaly Noise
                </span>
              </div>
            </div>

            {/* Interactive Scatter Plot */}
            <div className="recharts-wrapper-custom" style={{ width: '100%', height: 380, marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    type="number" 
                    dataKey="x" 
                    name="PC1" 
                    stroke="#64748b" 
                    label={{ value: `Principal Component 1 (${(clusterData.explainedVariance[0]*100).toFixed(1)}% Var)`, position: 'insideBottom', offset: -10, fill: '#64748b', fontSize: 11 }} 
                  />
                  <YAxis 
                    type="number" 
                    dataKey="y" 
                    name="PC2" 
                    stroke="#64748b" 
                    label={{ value: `Principal Component 2 (${(clusterData.explainedVariance[1]*100).toFixed(1)}% Var)`, angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} 
                  />
                  <Tooltip content={<CustomScatterTooltip />} />
                  <Scatter name="Transactions" data={clusterData.points}>
                    {clusterData.points.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={getPointColor(entry)}
                        stroke={entry.isAnomaly ? '#ffffff' : 'transparent'}
                        strokeWidth={entry.isAnomaly ? 1.5 : 0}
                        r={entry.isAnomaly ? 6 : 4}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Clustering Performance Scorecard */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div className="panel-title-row">
              <div>
                <h3 className="section-title">Comparative Clustering Quality Matrix (`cluster.py`)</h3>
                <p className="section-desc">
                  Evaluating partition density, cluster cohesion, and noise separation efficacy across all 4 algorithms.
                </p>
              </div>
            </div>

            <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
              <table className="forensic-table">
                <thead>
                  <tr>
                    <th>Algorithm</th>
                    <th>Silhouette Coefficient ↑</th>
                    <th>Calinski-Harabasz Index ↑</th>
                    <th>Davies-Bouldin Index ↓</th>
                    <th>Identified Clusters</th>
                    <th>Noise Outliers Isolated</th>
                    <th>Optimal Forensic Application</th>
                  </tr>
                </thead>
                <tbody>
                  {CLUSTERING_BENCHMARKS.map((c, i) => (
                    <tr key={i} className={c.algorithm.startsWith(selectedClusterAlgo) ? 'proposed-model-row' : ''}>
                      <td className="font-mono font-bold text-accent">{c.algorithm}</td>
                      <td className="font-mono font-bold text-success">{c.silhouette.toFixed(3)}</td>
                      <td className="font-mono">{c.calinskiHarabasz.toLocaleString()}</td>
                      <td className="font-mono">{c.daviesBouldin.toFixed(3)}</td>
                      <td className="font-mono">{c.clustersFound} partitions</td>
                      <td className="font-mono font-bold text-danger">{c.noisePoints} noise points</td>
                      <td className="text-muted text-xs">{c.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
