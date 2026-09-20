import React, { useState } from 'react';
import { Shield, ExternalLink, Copy, Check, Table, Activity, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { EXCHANGES, exchangeDatasets, CORRELATION_DATA, FEATURE_PARTITIONS, MODEL_METRICS } from '../data/thesisData';

export default function DatasetsView() {
  const [selectedExchange, setSelectedExchange] = useState('binance');
  const [copiedWallet, setCopiedWallet] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('features');

  const exInfo = EXCHANGES.find(e => e.id === selectedExchange) || EXCHANGES[0];
  const dataset = exchangeDatasets[selectedExchange] || { series: [], totalRecords: 0, wallets: [], features: [] };
  const correlations = CORRELATION_DATA[selectedExchange] || [];
  const partition = FEATURE_PARTITIONS[selectedExchange] || FEATURE_PARTITIONS.binance;
  const ablation = MODEL_METRICS.ablation || {};

  const copyWallet = (address) => {
    navigator.clipboard.writeText(address);
    setCopiedWallet(address);
    setTimeout(() => setCopiedWallet(null), 2000);
  };

  const ablationChart = EXCHANGES.map(ex => ({
    exchange: ex.name.split(' ')[0],
    important: ablation.important && ablation.important[ex.id] ? ablation.important[ex.id].rmse : null,
    unimportant: ablation.unimportant && ablation.unimportant[ex.id] ? ablation.unimportant[ex.id].rmse : null,
  }));

  return (
    <div className="view-container">
      {/* Exchange switcher + subtabs */}
      <div className="glass-panel exchange-dataset-header-panel">
        <div className="exchange-nav-row">
          {EXCHANGES.map(ex => (
            <button
              key={ex.id}
              className={`exchange-card-tab ${selectedExchange === ex.id ? 'active' : ''}`}
              onClick={() => setSelectedExchange(ex.id)}
            >
              <span className="ex-icon">{ex.logo}</span>
              <div className="ex-details">
                <span className="ex-title">{ex.name}</span>
                <span className="ex-meta">{ex.records.toLocaleString()} days ({ex.dateSpan})</span>
              </div>
            </button>
          ))}
        </div>

        <div className="dataset-subtabs-row">
          <button className={`subtab-btn ${activeSubTab === 'features' ? 'active' : ''}`} onClick={() => setActiveSubTab('features')}>
            <Table size={16} /> Feature Store
          </button>
          <button className={`subtab-btn ${activeSubTab === 'saliency' ? 'active' : ''}`} onClick={() => setActiveSubTab('saliency')}
            style={{ background: activeSubTab === 'saliency' ? 'rgba(16, 185, 129, 0.2)' : 'transparent', color: activeSubTab === 'saliency' ? '#34d399' : 'inherit' }}>
            <Sparkles size={16} /> Important vs Unimportant
          </button>
          <button className={`subtab-btn ${activeSubTab === 'correlations' ? 'active' : ''}`} onClick={() => setActiveSubTab('correlations')}
            style={{ background: activeSubTab === 'correlations' ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: activeSubTab === 'correlations' ? '#93c5fd' : 'inherit' }}>
            <Activity size={16} /> Correlation Analysis
          </button>
          <button className={`subtab-btn ${activeSubTab === 'wallets' ? 'active' : ''}`} onClick={() => setActiveSubTab('wallets')}>
            <Shield size={16} /> Monitored Wallets ({dataset.wallets?.length || 0})
          </button>
        </div>
      </div>

      {/* FEATURES */}
      {activeSubTab === 'features' && (
        <div className="subtab-content-grid">
          <div className="glass-panel" style={{ padding: '1.5rem', flex: 1.5 }}>
            <h3 className="section-title">Feature schema — {exInfo.name}</h3>
            <p className="section-desc">On-chain daily features extracted for this exchange. The forecast target is <code>transaction_amount_usd</code>.</p>
            <div className="table-responsive-container" style={{ marginTop: '1rem' }}>
              <table className="forensic-table">
                <thead><tr><th>#</th><th>Feature</th></tr></thead>
                <tbody>
                  {(dataset.features || []).map((f, i) => (
                    <tr key={f}>
                      <td className="font-mono text-muted">{i + 1}</td>
                      <td className="font-mono text-accent">{f}{f === 'transaction_amount_usd' && <span className="badge success" style={{ marginLeft: 8 }}>target</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', flex: 1 }}>
            <h3 className="section-title">Dataset specification</h3>
            <div className="specs-list" style={{ marginTop: '1rem' }}>
              <div className="spec-item"><span className="spec-label">Exchange</span><span className="spec-val font-mono">{exInfo.name}</span></div>
              <div className="spec-item"><span className="spec-label">Pair</span><span className="spec-val font-mono">{exInfo.pairs}</span></div>
              <div className="spec-item"><span className="spec-label">Date span</span><span className="spec-val font-mono">{dataset.dateStart} → {dataset.dateEnd}</span></div>
              <div className="spec-item"><span className="spec-label">Daily records</span><span className="spec-val font-mono">{dataset.totalRecords?.toLocaleString()}</span></div>
              <div className="spec-item"><span className="spec-label">Features</span><span className="spec-val font-mono">{dataset.features?.length || '—'}</span></div>
              <div className="spec-item"><span className="spec-label">Train / test split</span><span className="spec-val font-mono">80% / 20%</span></div>
              <div className="spec-item"><span className="spec-label">Lookback window</span><span className="spec-val font-mono">10 days</span></div>
              <div className="spec-item"><span className="spec-label">Anomaly rule</span><span className="spec-val font-mono">|actual − forecast| &gt; 3σ</span></div>
            </div>
          </div>
        </div>
      )}

      {/* SALIENCY */}
      {activeSubTab === 'saliency' && (
        <div className="view-container">
          <div className="subtab-content-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#34d399' }}>Important features (retained)</h4>
                </div>
                <span className="badge success">{partition.important.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {partition.important.map((f, i) => (
                  <div key={i} className="glass-panel" style={{ padding: '12px 14px', background: 'rgba(16, 185, 129, 0.04)', borderColor: 'rgba(16, 185, 129, 0.15)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="font-mono font-bold text-accent">{f.name}</span>
                      <span className="badge neutral text-xs">{f.category}</span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{f.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px #ef4444' }}></div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f87171' }}>Unimportant features (filtered)</h4>
                </div>
                <span className="badge danger">{partition.unimportant.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {partition.unimportant.map((f, i) => (
                  <div key={i} className="glass-panel" style={{ padding: '12px 14px', background: 'rgba(239, 68, 68, 0.04)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="font-mono font-bold text-danger">{f.name}</span>
                      <span className="badge neutral text-xs">{f.category}</span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{f.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Real ablation from metrics.json */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div className="panel-title-row">
              <div>
                <h3 className="section-title">Measured ablation — LSTM+Attention RMSE (test split)</h3>
                <p className="section-desc">
                  Same model trained on important vs. unimportant feature sets, measured on held-out data. Lower RMSE is better.
                </p>
              </div>
            </div>
            <div className="recharts-wrapper-custom" style={{ width: '100%', height: 300, marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ablationChart} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="exchange" stroke="#64748b" />
                  <YAxis stroke="#64748b" label={{ value: 'RMSE ↓', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend />
                  <Bar dataKey="important" name="Important features" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="unimportant" name="Unimportant features" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* CORRELATIONS */}
      {activeSubTab === 'correlations' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="panel-title-row">
            <div>
              <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
                <Activity size={12} /> Bivariate statistical saliency
              </span>
              <h3 className="section-title" style={{ marginTop: 6 }}>{exInfo.name}: Pearson & Spearman correlation with transaction amount</h3>
              <p className="section-desc">
                Correlation between each on-chain feature and <code>transaction_amount_usd</code>. Core factors are selected where |r| ≥ τ and |ρ| ≥ τ.
              </p>
            </div>
          </div>

          <div className="recharts-wrapper-custom" style={{ width: '100%', height: 320, marginTop: '1.25rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={correlations} margin={{ top: 20, right: 30, left: 10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="feature" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-25} textAnchor="end" interval={0} />
                <YAxis stroke="#64748b" domain={[-0.2, 1.0]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Legend />
                <Bar dataKey="spearman_r" name="Spearman (ρ)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pearson_r" name="Pearson (r)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="table-responsive-container" style={{ marginTop: '2rem' }}>
            <table className="forensic-table">
              <thead>
                <tr><th>Feature</th><th>Spearman (ρ)</th><th>Pearson (r)</th><th>Strength</th></tr>
              </thead>
              <tbody>
                {correlations.map((c, i) => (
                  <tr key={i}>
                    <td className="font-mono font-medium text-accent">{c.feature}</td>
                    <td className="font-mono font-bold" style={{ color: '#60a5fa' }}>{c.spearman_r.toFixed(4)}</td>
                    <td className="font-mono font-bold" style={{ color: '#34d399' }}>{c.pearson_r.toFixed(4)}</td>
                    <td className="text-xs text-muted">
                      {Math.abs(c.spearman_r) > 0.85 ? 'Strong' : Math.abs(c.spearman_r) > 0.65 ? 'Moderate' : 'Weak'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WALLETS */}
      {activeSubTab === 'wallets' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="panel-title-row">
            <div>
              <h3 className="section-title">Monitored {exInfo.name} Ethereum wallets</h3>
              <p className="section-desc">Exchange-labeled Ethereum addresses aggregated into this exchange’s daily series.</p>
            </div>
            <span className="badge neutral">{dataset.wallets?.length || 0} addresses</span>
          </div>
          <div className="wallets-grid" style={{ marginTop: '1.5rem' }}>
            {(dataset.wallets && dataset.wallets.length ? dataset.wallets : []).map((addr, i) => (
              <div key={i} className="wallet-card">
                <div className="wallet-header">
                  <span className="wallet-index">#{i + 1}</span>
                </div>
                <div className="wallet-address-row">
                  <span className="wallet-addr-text font-mono">{addr}</span>
                  <button className="btn-icon-action" title="Copy" onClick={() => copyWallet(addr)}>
                    {copiedWallet === addr ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                  </button>
                  <a href={`https://etherscan.io/address/${addr}`} target="_blank" rel="noreferrer" className="btn-icon-action" title="Etherscan">
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            ))}
            {(!dataset.wallets || !dataset.wallets.length) && (
              <p className="text-muted">No wallet addresses recorded for this exchange in the dataset export.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
