import React from 'react';
import { Printer, CheckCircle2 } from 'lucide-react';
import { EXCHANGES, exchangeDatasets, AVAILABLE_MODELS, CORRELATION_DATA, modelMean } from '../data/thesisData';

// Abnormal transaction-amount events reported in the study, per exchange.
const ANOMALY_COUNTS = { binance: 4, coinbase: 1, huobi: 3, kraken: 2, kucoin: 3 };

export default function ExportReportModal({ onClose }) {
  const handlePrint = () => window.print();

  const totalDays = Object.values(exchangeDatasets).reduce((a, c) => a + (c.totalRecords || 0), 0);
  const totalAnomalies = Object.values(ANOMALY_COUNTS).reduce((a, b) => a + b, 0);
  const topCorr = (CORRELATION_DATA.binance || []).slice(0, 5);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel report-modal-container" onClick={e => e.stopPropagation()}>
        <div className="report-modal-actions no-print">
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="printable-report-sheet">
          <div className="report-doc-header">
            <div className="report-brand">
              <div>
                <h1 className="report-main-title">Exchange Anomaly Detection - Summary</h1>
                <div className="report-sub-title">On-chain abnormal transaction-amount detection across five cryptocurrency exchanges</div>
              </div>
            </div>
          </div>

          <hr className="report-divider" />

          <div className="report-section">
            <h2 className="report-heading">1. Overview</h2>
            <p className="report-paragraph">
              Daily on-chain features were extracted for five exchanges (Binance, Coinbase, Huobi, Kraken, KuCoin). Pearson and
              Spearman correlation select the core features per exchange; an LSTM with temporal attention forecasts the daily
              transaction amount, and days deviating by more than 3σ from the forecast are flagged as abnormal. A Differential
              Evolution search tunes the model hyperparameters, and GRU / RNN / plain-LSTM and statistical baselines (ARIMA, SVR,
              historical average) are evaluated for comparison. All metrics below are measured on the 20% test split

            </p>
            <div className="report-stats-grid">
              <div className="r-stat-box"><span className="r-stat-val font-mono">{totalDays.toLocaleString()}</span><span className="r-stat-lbl">Daily records</span></div>
              <div className="r-stat-box"><span className="r-stat-val font-mono text-danger">{totalAnomalies}</span><span className="r-stat-lbl">Abnormal events (3σ)</span></div>
              <div className="r-stat-box"><span className="r-stat-val font-mono">5</span><span className="r-stat-lbl">Exchanges</span></div>
              <div className="r-stat-box"><span className="r-stat-val font-mono text-success">{(modelMean('de', 'mape') ?? modelMean('lstm_attn', 'mape'))?.toFixed(3) ?? '—'}</span><span className="r-stat-lbl">Mean MAPE (proposed)</span></div>
            </div>
          </div>

          <div className="report-section">
            <h2 className="report-heading">2. Correlation with transaction amount (Binance, top 5)</h2>
            <table className="report-table">
              <thead><tr><th>Feature</th><th>Spearman (ρ)</th><th>Pearson (r)</th></tr></thead>
              <tbody>
                {topCorr.map((c, i) => (
                  <tr key={i}><td className="font-mono"><strong>{c.feature}</strong></td><td className="font-mono">{c.spearman_r.toFixed(4)}</td><td className="font-mono">{c.pearson_r.toFixed(4)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="report-section">
            <h2 className="report-heading">3. Exchange scope & abnormal events</h2>
            <table className="report-table">
              <thead><tr><th>Exchange</th><th>Span</th><th>Days</th><th>Abnormal events</th></tr></thead>
              <tbody>
                {EXCHANGES.map((ex, i) => (
                  <tr key={i}>
                    <td><strong>{ex.name}</strong> ({ex.pairs})</td>
                    <td className="font-mono">{ex.dateSpan}</td>
                    <td className="font-mono">{exchangeDatasets[ex.id]?.totalRecords?.toLocaleString()}</td>
                    <td className="font-mono font-bold text-danger">{ANOMALY_COUNTS[ex.id]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="report-section">
            <h2 className="report-heading">4. Model benchmarks — mean over 5 exchanges</h2>
            <table className="report-table">
              <thead><tr><th>Model</th><th>Family</th><th>RMSE ↓</th><th>MAE ↓</th><th>MAPE ↓</th><th>R² ↑</th></tr></thead>
              <tbody>
                {AVAILABLE_MODELS.map((m, i) => {
                  const r = modelMean(m.key, 'rmse'), a = modelMean(m.key, 'mae'), p = modelMean(m.key, 'mape'), r2 = modelMean(m.key, 'r2');
                  return (
                    <tr key={i} className={m.isProposed ? 'report-proposed-row' : ''}>
                      <td><strong>{m.name}</strong></td>
                      <td>{m.category}</td>
                      <td className="font-mono">{r != null ? r.toFixed(4) : '—'}</td>
                      <td className="font-mono">{a != null ? a.toFixed(4) : '—'}</td>
                      <td className="font-mono">{p != null ? p.toFixed(4) : '—'}</td>
                      <td className="font-mono">{r2 != null ? r2.toFixed(3) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="report-paragraph" style={{ fontSize: '0.78rem', marginTop: 6 }}>
              MAPE is a fraction (0.45 = 45%), computed on the MinMax-scaled series. R² can be low or negative on these noisy series.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
