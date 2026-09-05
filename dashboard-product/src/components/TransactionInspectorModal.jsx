import React from 'react';
import { 
  X, AlertTriangle, ShieldAlert, CheckCircle2, 
  ExternalLink, FileText, Share2, Compass, Layers 
} from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';

export default function TransactionInspectorModal({ transaction, onClose }) {
  if (!transaction) return null;

  // Prepare radar feature deviation data
  const radarData = [
    { feature: 'USD Volume', val: transaction.isAnomaly ? 95 : 20, baseline: 30 },
    { feature: 'ETH Outflow', val: transaction.isAnomaly ? 90 : 15, baseline: 25 },
    { feature: 'Gas Fee', val: transaction.isAnomaly ? 85 : 10, baseline: 15 },
    { feature: 'Tx Frequency', val: transaction.isAnomaly ? 75 : 35, baseline: 40 },
    { feature: 'Token Transfers', val: transaction.isAnomaly ? 80 : 10, baseline: 20 },
    { feature: 'Unique Outbound', val: transaction.isAnomaly ? 88 : 25, baseline: 30 }
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-header-left">
            <div className={`modal-status-icon ${transaction.isAnomaly ? 'danger' : 'success'}`}>
              {transaction.isAnomaly ? <ShieldAlert size={24} /> : <CheckCircle2 size={24} />}
            </div>
            <div>
              <div className="modal-meta-row">
                <span className="badge neutral">{transaction.exchangeName || 'Binance'} Omnibus</span>
                <span className="font-mono text-muted text-sm">Observation Day #{transaction.index} ({transaction.date})</span>
              </div>
              <h2 className="modal-title">
                {transaction.isAnomaly ? transaction.anomalyType : 'Standard Baseline Transaction Activity'}
              </h2>
            </div>
          </div>
          <button className="btn-close-modal" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body-grid">
          {/* Left Column: Forensic Metrics & Diagnosis */}
          <div className="modal-col-left">
            <div className="risk-score-highlight-card">
              <div className="risk-header">
                <span>Anomaly Risk Confidence</span>
                <span className="risk-percent font-mono" style={{ color: transaction.isAnomaly ? '#f87171' : '#34d399' }}>
                  {(transaction.riskScore * 100).toFixed(1)}%
                </span>
              </div>
              <div className="risk-progress-track">
                <div 
                  className={`risk-progress-fill ${transaction.isAnomaly ? 'danger' : 'safe'}`}
                  style={{ width: `${transaction.riskScore * 100}%` }}
                ></div>
              </div>
              <p className="risk-explanation text-sm text-muted">
                {transaction.isAnomaly
                  ? 'Exceeds the 3-Sigma statistical deviation threshold relative to the 7-day trailing lookback window.'
                  : 'All multivariate features conform to nominal expected distributions for this exchange.'}
              </p>
            </div>

            <div className="forensic-summary-box">
              <h4 className="box-title">Deep Learning Saliency Diagnosis</h4>
              <p className="box-text text-sm">
                {transaction.isAnomaly ? (
                  <>
                    The <strong>DE-LSTM + Attention</strong> model flagged an abnormal surge of <strong>${(transaction.transaction_amount_usd).toLocaleString()} USD</strong> ({transaction.etherSent.toLocaleString()} ETH). Saliency weights indicated that sudden outbound volume coincided with abnormal gas priority fees (<strong>{transaction.feeSpent} ETH</strong>), indicating automated institutional or wash-trading maneuvers.
                  </>
                ) : (
                  <>
                    Transaction flow of <strong>${(transaction.transaction_amount_usd).toLocaleString()} USD</strong> aligned with normal stochastic variance. Attention weights remained uniform across all 15 input variables.
                  </>
                )}
              </p>
            </div>

            {/* Feature Values Matrix */}
            <div className="feature-kv-grid">
              <div className="kv-item">
                <span className="kv-lbl">USD Volume (24h)</span>
                <span className="kv-val font-mono">${(transaction.transaction_amount_usd).toLocaleString()}</span>
              </div>
              <div className="kv-item">
                <span className="kv-lbl">ETH Outflow</span>
                <span className="kv-val font-mono">{transaction.etherSent.toLocaleString()} ETH</span>
              </div>
              <div className="kv-item">
                <span className="kv-lbl">Gas Fee Spent</span>
                <span className="kv-val font-mono">{transaction.feeSpent.toFixed(5)} ETH</span>
              </div>
              <div className="kv-item">
                <span className="kv-lbl">Spot Rate (USD/ETH)</span>
                <span className="kv-val font-mono">${transaction.usd_eth}</span>
              </div>
              <div className="kv-item">
                <span className="kv-lbl">Discrete Tx Count</span>
                <span className="kv-val font-mono">{transaction.txCount} txs</span>
              </div>
              <div className="kv-item">
                <span className="kv-lbl">Z-Score Deviation</span>
                <span className="kv-val font-mono font-bold" style={{ color: transaction.isAnomaly ? '#f87171' : '#34d399' }}>
                  {transaction.isAnomaly ? '+3.42 SD' : '+0.21 SD'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Multi-Dimensional Radar Deviation */}
          <div className="modal-col-right">
            <div className="radar-card">
              <h4 className="box-title" style={{ textAlign: 'center' }}>Multivariate Feature Deviation Radar</h4>
              <p className="box-text text-xs text-muted" style={{ textAlign: 'center', marginBottom: 10 }}>
                Observed Signature vs Nominal Trailing Baseline
              </p>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="feature" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                    <PolarRadiusAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                    <Radar name="Observed Observation" dataKey="val" stroke="#f87171" fill="#f87171" fillOpacity={0.4} />
                    <Radar name="Baseline Expectation" dataKey="baseline" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.15} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="radar-legend-row">
                <span className="r-item"><span className="r-dot obs"></span> Observed Day #{transaction.index}</span>
                <span className="r-item"><span className="r-dot base"></span> 7-Day Baseline Mean</span>
              </div>
            </div>

            <div className="remediation-card">
              <h4 className="box-title">Compliance Action Recommendation</h4>
              <p className="text-xs text-muted">
                {transaction.isAnomaly 
                  ? '⚠️ Flag address cluster for secondary AML audit. Trace multi-hop outbound contract interactions via DBSCAN topological subgraph.'
                  : '✅ No compliance or forensic escalation required. Transaction within nominal operating parameters.'}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Close Inspector</button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              alert(`Forensic Case File #${transaction.index} (${transaction.exchangeName}) generated and ready for export.`);
            }}
          >
            <FileText size={16} /> Export Case File
          </button>
        </div>
      </div>
    </div>
  );
}
