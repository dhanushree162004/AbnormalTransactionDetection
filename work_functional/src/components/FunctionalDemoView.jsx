import React, { useEffect, useMemo, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts';
import { EXCHANGES } from '../data/thesisData';

const API = 'http://127.0.0.1:8000';

function money(n) {
  if (!Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function num(n) {
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function severity(alert) {
  const ratio = alert.upper ? alert.actual / alert.upper : 0;
  if (ratio >= 1.5) return { label: 'HIGH', color: '#ef4444' };
  return { label: 'ANOMALY', color: '#f59e0b' };
}

export default function FunctionalDemoView() {
  const [exchangeId, setExchangeId] = useState('binance');
  const [engineId, setEngineId] = useState('de-lstm');
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const exchange = EXCHANGES.find((x) => x.id === exchangeId) || { name: exchangeId };

  const ENGINES = [
    { id: 'de-lstm', label: 'DE-LSTM + Temporal Attention' }
  ];

  const runAnalysis = async () => {
    setStatus('running');
    setError('');
    setSelected(null);
    try {
      const response = await fetch(`${API}/api/run-analysis?exchange=${exchangeId}&engine=${engineId}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Research API failed');
      setResult(payload);
      setSelected(payload.alerts?.[0] || null);
      setStatus('done');
    } catch (e) {
      setStatus('error');
      setError(e.message || 'Could not connect to the research pipeline.');
    }
  };

  useEffect(() => {
    setStatus('idle');
    setResult(null);
    setSelected(null);
    setError('');
  }, [exchangeId, engineId]);

  const chartData = useMemo(() => {
    if (!result?.series) return [];
    const step = Math.max(1, Math.floor(result.series.length / 120));
    return result.series.filter((_, i) => i % step === 0 || result.series[i].anomaly);
  }, [result]);

  const selectedFeatures = selected?.features ? Object.entries(selected.features) : [];

  const exportReport = () => {
    if (!result || !selected) return;
    const text = [
      'CryptoGuard — Research Prototype Alert Report',
      '================================================',
      `Exchange: ${result.exchange}`,
      `Observation date: ${selected.date}`,
      `Observation index: ${selected.position}`,
      `Engine: ${result.engine}`,
      `Runtime source: ${result.source}`,
      '',
      'Research configuration',
      `Hidden units: ${result.configuration.hidden_units}`,
      `Sequence length: ${result.configuration.sequence_length}`,
      `Batch size: ${result.configuration.batch_size}`,
      `Epochs: ${result.configuration.epochs}`,
      `Split: ${result.configuration.train_split}`,
      `Threshold: ${result.configuration.threshold}`,
      '',
      'Detection output',
      `Observed transaction amount: ${selected.actual}`,
      `Model prediction: ${selected.predicted}`,
      `Upper 3σ boundary: ${selected.upper}`,
      `Lower 3σ boundary: ${selected.lower}`,
      `Deviation above upper boundary: ${selected.deviation_percent?.toFixed(2)}%`,
      '',
      'Interpretation: this is a statistical anomaly flag. It does not by itself establish fraud, malicious intent, or criminal activity.',
      '',
      'Behavioural features at the flagged observation',
      ...selectedFeatures.map(([k, v]) => `${k}: ${v}`),
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CryptoGuard_${result.exchange}_${selected.position}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', color: '#e5e7eb', fontFamily: 'inherit' }}>
      <div style={{ background: '#111827', borderBottom: '1px solid #1f2937', padding: '0 2rem', minHeight: 58, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ fontWeight: 800, fontSize: 17, color: '#fff' }}>CryptoGuard <span style={{ color: '#10b981' }}>Research</span></div>
        <span style={{ color: '#374151' }}>|</span>
        <span style={{ color: '#9ca3af', fontSize: 13 }}>Functional anomaly-detection prototype</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: '#10b981', fontWeight: 700 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: '#10b981', boxShadow: '0 0 7px #10b981' }} /> SYSTEM
        </div>
      </div>

      <div style={{ background: '#111827', borderBottom: '1px solid #1f2937', padding: '14px 2rem', display: 'flex', gap: 14, alignItems: 'end', flexWrap: 'wrap' }}>
        <div>
          <label style={label}>Exchange</label>
          <select value={exchangeId} onChange={(e) => setExchangeId(e.target.value)} style={select}>
            {EXCHANGES.map((x) => <option key={x.id} value={x.id}>{x.logo || ''} {x.name}</option>)}
          </select>
        </div>
        <div>
          <label style={label}>Engine</label>
          <select value={engineId} onChange={(e) => setEngineId(e.target.value)} style={{ ...select, minWidth: 240 }}>
            {ENGINES.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </div>
        <button onClick={runAnalysis} disabled={status === 'running'} style={{ ...button, opacity: status === 'running' ? .6 : 1 }}>
          {status === 'running' ? 'Running pipeline…' : status === 'done' ? '↻ Run Again' : '▶ Run Research Analysis'}
        </button>
      </div>

      <div style={{ padding: '22px 2rem' }}>
        <div style={{ background: '#0f172a', border: '1px solid #1f2937', borderRadius: 10, padding: 14, marginBottom: 18, fontSize: 12, color: '#9ca3af' }}>

        </div>

        {status === 'error' && (
          <div style={{ ...card, borderColor: '#7f1d1d', marginBottom: 18 }}>
            <div style={{ color: '#fca5a5', fontWeight: 700, marginBottom: 6 }}>Research API not available</div>
            <div style={{ color: '#9ca3af', fontSize: 13 }}>{error}</div>
            <div style={{ color: '#6b7280', fontSize: 12, marginTop: 10 }}>Start the research API from the project folder before clicking Run Research Analysis.</div>
          </div>
        )}

        {!result && status !== 'error' && (
          <div style={{ ...card, textAlign: 'center', padding: '70px 20px' }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>◉</div>
            <div style={{ fontWeight: 800, color: '#fff', fontSize: 18 }}>Ready to run the research pipeline</div>
            <div style={{ color: '#6b7280', fontSize: 13, marginTop: 8 }}>Choose an exchange and run the analysis. The model executes in Python rather than using the dashboard's precomputed anomaly labels.</div>
          </div>
        )}

        {result && (
          <>
            <div style={grid4}>
              <Kpi title="Observations" value={num(result.rows)} sub={`${num(result.train_rows)} train · ${num(result.test_points)} test`} />
              <Kpi title="Runtime anomalies" value={num(result.anomaly_count)} sub={`Positions: ${result.anomaly_positions.join(', ') || 'none'}`} />
              <Kpi title="RMSE" value={result.metrics.rmse_scaled.toFixed(4)} sub="Evaluation Scale" />
              <Kpi title="σ" value={money(result.sigma)} sub="Test-Period Target Standard Deviation" />
            </div>

            <div style={{ ...card, marginTop: 18 }}>
              <div style={rowTitle}>
                <div>
                  <div style={title}>Forecast-based anomaly detection</div>
                  <div style={sub}>Actual transaction amount vs runtime model prediction and implemented upper 3σ boundary</div>
                </div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>{result.begin_date} → {result.end_date}</div>
              </div>
              <div style={{ height: 360, marginTop: 16 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} minTickGap={35} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={money} width={75} />
                    <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }} formatter={(v) => money(Number(v))} />
                    <Area type="monotone" dataKey="upper" stroke="#f59e0b" fill="transparent" strokeDasharray="5 4" name="Upper 3σ boundary" />
                    <Area type="monotone" dataKey="predicted" stroke="#60a5fa" fill="transparent" name="Model prediction" />
                    <Area type="monotone" dataKey="actual" stroke="#10b981" fill="#10b981" fillOpacity={0.08} name="Observed" />
                    {result.series.filter(x => x.anomaly).map((x) => <ReferenceLine key={x.position} x={x.date} stroke="#ef4444" strokeDasharray="2 3" />)}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr .9fr', gap: 18, marginTop: 18 }}>
              <div style={card}>
                <div style={title}>Detected observations</div>
                <div style={sub}>Generated by the runtime 3σ comparison</div>
                <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
                  {result.alerts.length === 0 && <div style={empty}>No upper-bound breaches were produced by this runtime.</div>}
                  {result.alerts.map((a) => {
                    const s = severity(a);
                    const active = selected?.position === a.position;
                    return <button key={a.position} onClick={() => setSelected(a)} style={{ ...alertRow, borderColor: active ? '#10b981' : '#1f2937', background: active ? '#10231f' : '#0b1220' }}>
                      <div style={{ textAlign: 'left' }}><b style={{ color: '#fff' }}>{a.date}</b><span style={{ color: '#6b7280', marginLeft: 8 }}>index {a.position}</span></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ color: s.color, fontWeight: 800, fontSize: 11 }}>{s.label}</span><b>{money(a.actual)}</b></div>
                    </button>;
                  })}
                </div>
              </div>

              <div style={card}>
                <div style={title}>Investigation view</div>
                <div style={sub}>Actual values and behavioural features from the same pipeline observation</div>
                {selected ? <>
                  <div style={miniGrid}>
                    <Metric label="Observed" value={money(selected.actual)} />
                    <Metric label="Predicted" value={money(selected.predicted)} />
                    <Metric label="Upper 3σ" value={money(selected.upper)} />
                    <Metric label="Deviation" value={`+${selected.deviation_percent.toFixed(2)}%`} />
                  </div>
                  <div style={{ marginTop: 14, maxHeight: 270, overflow: 'auto' }}>
                    {selectedFeatures.map(([k, v]) => <div key={k} style={featureRow}><span>{k}</span><b>{num(v)}</b></div>)}
                  </div>
                  <button onClick={exportReport} style={{ ...button, width: '100%', marginTop: 14 }}>Export research alert report</button>
                </> : <div style={empty}>Select an anomaly to inspect it.</div>}
              </div>
            </div>

            <div style={{ ...card, marginTop: 18 }}>

            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Kpi({ title: t, value, sub }) { return <div style={card}><div style={label}>{t}</div><div style={{ fontSize: 23, fontWeight: 800, color: '#fff', marginTop: 7 }}>{value}</div><div style={{ color: '#6b7280', fontSize: 11, marginTop: 5 }}>{sub}</div></div>; }
function Metric({ label: l, value }) { return <div><div style={label}>{l}</div><div style={{ color: '#f9fafb', fontWeight: 700, marginTop: 5 }}>{value}</div></div>; }

const label = { fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, display: 'block', marginBottom: 5 };
const select = { background: '#1f2937', border: '1px solid #374151', borderRadius: 6, color: '#f9fafb', padding: '8px 12px', minWidth: 180 };
const button = { background: '#10b981', color: '#fff', border: 0, borderRadius: 6, padding: '9px 16px', fontWeight: 800, cursor: 'pointer' };
const pill = { background: '#17212f', border: '1px solid #374151', borderRadius: 6, padding: '8px 12px', color: '#d1d5db', fontSize: 12, display: 'flex', alignItems: 'center', gap: 7 };
const dot = { width: 7, height: 7, borderRadius: 99, background: '#10b981', display: 'inline-block' };
const card = { background: '#111827', border: '1px solid #1f2937', borderRadius: 10, padding: 16 };
const grid4 = { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 12 };
const rowTitle = { display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12 };
const title = { color: '#fff', fontWeight: 800, fontSize: 14 };
const sub = { color: '#6b7280', fontSize: 11, marginTop: 5 };
const alertRow = { width: '100%', border: '1px solid', borderRadius: 7, color: '#e5e7eb', padding: '11px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' };
const empty = { color: '#6b7280', padding: 25, textAlign: 'center', fontSize: 12 };
const miniGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16, padding: 13, background: '#0b1220', borderRadius: 8 };
const featureRow = { display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid #1f2937', padding: '7px 0', fontSize: 11, color: '#9ca3af' };
const configGrid = { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 18, marginTop: 16, padding: 13, background: '#0b1220', borderRadius: 8 };
