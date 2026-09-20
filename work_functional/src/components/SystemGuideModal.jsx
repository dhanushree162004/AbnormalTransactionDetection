import React from 'react';
import { X, HelpCircle, Activity, Cpu, ArrowRight, Zap, BarChart2, CheckCircle2 } from 'lucide-react';

export default function SystemGuideModal({ onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel guide-modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-status-icon success"><HelpCircle size={24} /></div>
            <div>
              <div className="modal-meta-row">
                <span className="badge neutral">Method Guide</span>
                <span className="font-mono text-muted text-sm">Pipeline & metrics</span>
              </div>
              <h2 className="modal-title">How the detection pipeline works</h2>
            </div>
          </div>
          <button className="btn-close-modal" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="guide-modal-content">
          <div className="guide-section">
            <h3 className="guide-section-title"><Activity size={18} color="#3b82f6" /> 1. End-to-end pipeline</h3>
            <p className="guide-text">
              The framework detects <strong>abnormal transaction amounts</strong> on centralized cryptocurrency exchanges by treating it
              as a time-series forecasting problem: predict the daily transaction amount, then flag days whose actual value deviates from the
              forecast by more than 3σ.
            </p>
            <div className="pipeline-flow-steps">
              <div className="flow-step-box">
                <span className="step-num">Step 1</span>
                <span className="step-heading">Data collection</span>
                <span className="step-desc">On-chain records for exchange-labeled wallets from Etherscan, aggregated into daily series.</span>
              </div>
              <ArrowRight size={18} className="flow-arrow" />
              <div className="flow-step-box">
                <span className="step-num">Step 2</span>
                <span className="step-heading">Correlation selection</span>
                <span className="step-desc">Pearson & Spearman select the core features per exchange (|r| ≥ τ ∩ |ρ| ≥ τ).</span>
              </div>
              <ArrowRight size={18} className="flow-arrow" />
              <div className="flow-step-box">
                <span className="step-num">Step 3</span>
                <span className="step-heading">Forecast</span>
                <span className="step-desc">A 10-day window is fed to an LSTM+Attention model (hyperparameters tuned by Differential Evolution).</span>
              </div>
              <ArrowRight size={18} className="flow-arrow" />
              <div className="flow-step-box alert-box">
                <span className="step-num">Step 4</span>
                <span className="step-heading">3σ flagging</span>
                <span className="step-desc">Days where the actual amount exceeds forecast ± 3σ are flagged as abnormal.</span>
              </div>
            </div>
          </div>

          <div className="guide-section">
            <h3 className="guide-section-title"><BarChart2 size={18} color="#06b6d4" /> 2. Correlation: Spearman vs. Pearson</h3>
            <div className="metrics-explainer-grid">
              <div className="m-explain-card">
                <span className="m-name" style={{ color: '#60a5fa' }}>Spearman (ρ)</span>
                <p className="m-desc">Rank correlation capturing monotonic relationships; robust to the heavy-tailed outliers common in on-chain data.</p>
              </div>
              <div className="m-explain-card">
                <span className="m-name" style={{ color: '#34d399' }}>Pearson (r)</span>
                <p className="m-desc">Linear correlation between a feature and transaction amount.</p>
              </div>
            </div>
          </div>

          <div className="guide-section">
            <h3 className="guide-section-title"><Cpu size={18} color="#10b981" /> 3. Evaluation metrics</h3>
            <p className="guide-text" style={{ marginBottom: 8 }}>
              This is unsupervised regression + 3σ flagging, so models are compared by forecasting error, not classification scores.
              There are no F1 / precision / recall values. All metrics are computed on the MinMax-scaled series, so MAPE is a fraction.
            </p>
            <div className="metrics-explainer-grid">
              <div className="m-explain-card"><span className="m-name">RMSE</span><p className="m-desc">Root mean squared error; penalizes large misses. Lower is better.</p></div>
              <div className="m-explain-card"><span className="m-name">MAE</span><p className="m-desc">Mean absolute error; average magnitude of error. Lower is better.</p></div>
              <div className="m-explain-card"><span className="m-name">MAPE (fraction)</span><p className="m-desc">Mean absolute percentage error as a fraction (0.45 = 45%). Lower is better.</p></div>
              <div className="m-explain-card"><span className="m-name">R²</span><p className="m-desc">Variance explained vs. the mean; can be negative on hard, noisy series.</p></div>
            </div>
          </div>

          <div className="guide-section">
            <h3 className="guide-section-title"><Zap size={18} color="#a855f7" /> 4. Models compared</h3>
            <div className="comparison-bullets-grid">
              <div className="c-bullet-item"><CheckCircle2 size={16} color="#34d399" /><div><strong>LSTM / GRU / RNN + Attention:</strong> recurrent forecasters with a temporal attention layer over the lookback window.</div></div>
              <div className="c-bullet-item"><CheckCircle2 size={16} color="#34d399" /><div><strong>Differential Evolution:</strong> searches the LSTM+Attention hyperparameters [n_units, seq_len, batch_size] to minimize total forecasting RMSE.</div></div>
              <div className="c-bullet-item"><CheckCircle2 size={16} color="#34d399" /><div><strong>Baselines:</strong> ARIMA, SVR and a historical-average benchmark for comparison.</div></div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
