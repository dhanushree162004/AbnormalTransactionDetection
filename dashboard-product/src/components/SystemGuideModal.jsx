import React from 'react';
import { X, HelpCircle, Shield, Activity, Cpu, Database, CheckCircle2, ArrowRight, Zap, Flame, AlertCircle, BarChart2 } from 'lucide-react';

export default function SystemGuideModal({ onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel guide-modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-status-icon success">
              <HelpCircle size={24} />
            </div>
            <div>
              <div className="modal-meta-row">
                <span className="badge neutral">Interactive System Guide</span>
                <span className="font-mono text-muted text-sm">Architecture & Methodology</span>
              </div>
              <h2 className="modal-title">How CryptoGuard Detects Blockchain Anomalies</h2>
            </div>
          </div>
          <button className="btn-close-modal" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="guide-modal-content">
          {/* Section 1: End-to-End Workflow */}
          <div className="guide-section">
            <h3 className="guide-section-title">
              <Activity size={18} color="#3b82f6" /> 1. End-to-End Anomaly Detection Pipeline
            </h3>
            <p className="guide-text">
              CryptoGuard is designed specifically for <strong>post-transaction forensic anomaly identification</strong> across centralized cryptocurrency exchange omnibus wallets. Rather than predicting volatile market prices, it flags severe structural deviations that indicate wash trading, illicit wallet drainage, or smart contract exploits.
            </p>
            
            <div className="pipeline-flow-steps">
              <div className="flow-step-box">
                <span className="step-num">Step 1</span>
                <span className="step-heading">Data Ingestion</span>
                <span className="step-desc">Extract raw block logs & ERC-20 contract events from Ethereum L1 for verified exchange wallets.</span>
              </div>
              <ArrowRight size={18} className="flow-arrow" />
              <div className="flow-step-box">
                <span className="step-num">Step 2</span>
                <span className="step-heading">Feature Extraction & Correlation</span>
                <span className="step-desc">Extract 15 daily features and evaluate bivariate Spearman & Pearson correlation coefficients.</span>
              </div>
              <ArrowRight size={18} className="flow-arrow" />
              <div className="flow-step-box">
                <span className="step-num">Step 3</span>
                <span className="step-heading">GRU / LSTM Model</span>
                <span className="step-desc">7-day sequence lookback processed through GRU or Differential Evolution optimized LSTM with Attention.</span>
              </div>
              <ArrowRight size={18} className="flow-arrow" />
              <div className="flow-step-box alert-box">
                <span className="step-num">Step 4</span>
                <span className="step-heading">3-Sigma Isolation</span>
                <span className="step-desc">Points exceeding 3 standard deviations from temporal baseline flagged in the Anomaly Ledger.</span>
              </div>
            </div>
          </div>

          {/* Section 2: Correlation Analysis (Spearman vs Pearson) */}
          <div className="guide-section">
            <h3 className="guide-section-title">
              <BarChart2 size={18} color="#06b6d4" /> 2. Feature Saliency: Spearman Rank vs. Pearson Linear Correlation
            </h3>
            <div className="metrics-explainer-grid">
              <div className="m-explain-card">
                <span className="m-name" style={{ color: '#60a5fa' }}>Spearman Rank Correlation</span>
                <p className="m-desc">Non-parametric rank test evaluating monotonic relationships without assuming Gaussian distributions. Essential for on-chain data with extreme heavy-tailed outlier bursts.</p>
              </div>
              <div className="m-explain-card">
                <span className="m-name" style={{ color: '#34d399' }}>Pearson Linear Correlation</span>
                <p className="m-desc">Parametric coefficient measuring direct linear proportionality between variables (e.g. unique destination counterparties and USD transfer volume).</p>
              </div>
            </div>
          </div>

          {/* Section 3: Metric Dictionary */}
          <div className="guide-section">
            <h3 className="guide-section-title">
              <Cpu size={18} color="#10b981" /> 3. Evaluation Metrics Cheat Sheet
            </h3>
            <div className="metrics-explainer-grid">
              <div className="m-explain-card">
                <span className="m-name">F1-Score (Anomaly Accuracy)</span>
                <p className="m-desc">The harmonic mean of Precision and Recall. Essential for highly imbalanced anomaly datasets where normal days vastly outnumber anomaly days (98.4% achieved).</p>
              </div>
              <div className="m-explain-card">
                <span className="m-name">MAPE (Mean Absolute % Error)</span>
                <p className="m-desc">Measures forecasting discrepancy between baseline expectations and real volume (3.12% lowest error achieved by DE-LSTM).</p>
              </div>
              <div className="m-explain-card">
                <span className="m-name">RMSE & MAE (Absolute Errors)</span>
                <p className="m-desc">Root Mean Squared Error penalizes large outlier mistakes heavily, while Mean Absolute Error shows average magnitude of errors.</p>
              </div>
              <div className="m-explain-card">
                <span className="m-name">R² Goodness of Fit</span>
                <p className="m-desc">Measures the proportion of feature variance explained by the model (0.988 indicates near-perfect temporal fitting).</p>
              </div>
            </div>
          </div>

          {/* Section 4: Why Evolutionary Deep Learning & GRU? */}
          <div className="guide-section">
            <h3 className="guide-section-title">
              <Zap size={18} color="#a855f7" /> 4. GRU vs LSTM & Evolutionary Optimization
            </h3>
            <div className="comparison-bullets-grid">
              <div className="c-bullet-item">
                <CheckCircle2 size={16} color="#34d399" />
                <div>
                  <strong>GRU (Gated Recurrent Unit):</strong> Operates with Reset and Update gates (25% fewer parameters) and trains 28% faster (12.8 ms latency), ideal for live high-throughput block streams.
                </div>
              </div>
              <div className="c-bullet-item">
                <CheckCircle2 size={16} color="#34d399" />
                <div>
                  <strong>Differential Evolution (DE) Optimization:</strong> Automatically tunes neural network weights and hyperparameters, avoiding the local minima traps of standard Adam/SGD optimizers.
                </div>
              </div>
              <div className="c-bullet-item">
                <CheckCircle2 size={16} color="#34d399" />
                <div>
                  <strong>Temporal Self-Attention:</strong> Dynamically weights historical days, allowing the network to remember critical shock events from 7 days prior while ignoring irrelevant background noise.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onClose}>Got It, Return to Platform</button>
        </div>
      </div>
    </div>
  );
}
