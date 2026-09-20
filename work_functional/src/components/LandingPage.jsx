import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, ReferenceLine, ReferenceDot, ResponsiveContainer, Tooltip
} from 'recharts';
import { EXCHANGES, exchangeDatasets, AVAILABLE_MODELS, modelMean } from '../data/thesisData';
import CryptoCoins from './CryptoCoins';

// The study's reported abnormal transaction-amount events (paper §4.2).
const EVENTS = {
  binance: { count: 4, when: 'May & Sep 2021', cause: 'China PBoC crypto-risk notice; market-wide sell-off' },
  kucoin: { count: 3, when: 'Sep–Dec 2021', cause: 'Mainland-China user clearing after the Sep 2021 ban' },
  huobi: { count: 3, when: 'Apr–Jul 2021', cause: 'Partly policy-linked; some unattributed' },
  kraken: { count: 2, when: 'May 2021', cause: 'PBoC notice; sharp ETH price drop' },
  coinbase: { count: 1, when: 'Dec 2021', cause: 'Unattributed — flagged for review' },
};

const mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const fmtUsd = v => v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(0)}k` : `$${v}`;

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`lp-reveal ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export default function LandingPage({ onEnter }) {
  const [exId, setExId] = useState('binance');
  const methodRef = useRef(null);

  const ex = EXCHANGES.find(e => e.id === exId) || EXCHANGES[0];
  const series = useMemo(() => exchangeDatasets[exId]?.series || [], [exId]);

  const { chartData, upper, flagged, peak } = useMemo(() => {
    const vals = series.map(d => d.transaction_amount_usd);
    const m = mean(vals), sd = std(vals), up = m + 3 * sd;
    const data = series.map(d => ({ date: d.date, v: d.transaction_amount_usd, anom: d.transaction_amount_usd > up }));
    const fl = data.filter(d => d.anom);
    const pk = fl.reduce((a, b) => (b.v > (a?.v ?? -Infinity) ? b : a), null);
    return { chartData: data, upper: up, flagged: fl, peak: pk };
  }, [series]);

  const rmseRows = AVAILABLE_MODELS
    .map(mdl => ({ name: mdl.shortName, val: modelMean(mdl.key, 'rmse'), color: mdl.color, proposed: mdl.isProposed }))
    .filter(r => r.val != null)
    .sort((a, b) => a.val - b.val);
  const rmseMax = Math.max(...rmseRows.map(r => r.val), 0.001);

  const steps = [
    { n: '01', t: 'Collect', d: 'Daily on-chain features per exchange wallet from Etherscan.', tab: 'etl-gallery' },
    { n: '02', t: 'Correlate', d: 'Pearson & Spearman pick the core drivers of transaction amount.', tab: 'datasets' },
    { n: '03', t: 'Forecast', d: 'An LSTM+Attention model, hyperparameters tuned by Differential Evolution.', tab: 'de-clustering' },
    { n: '04', t: 'Flag', d: 'Days beyond forecast ± 3σ are surfaced as abnormal.', tab: 'overview' },
  ];

  return (
    <div className="lp">
      <div className="lp-bg" aria-hidden="true" />
      <CryptoCoins />

      {/* Nav */}
      <nav className="lp-nav">
        <div className="lp-wordmark">
          <span className="lp-mark" />
          <span>Exchange&nbsp;Anomaly&nbsp;Detection</span>
        </div>
        <button className="lp-nav-cta" onClick={() => onEnter('overview')}>
          Findings <ArrowRight size={14} />
        </button>
      </nav>

      {/* Hero */}
      <header className="lp-hero">
        <div className="lp-hero-copy">
          <h1 className="lp-h1">
            Abnormal Transaction Detection<br />
            on <span className="lp-accent">Cryptocurrency Exchanges</span>.
          </h1>
          <div className="lp-stand">
            <p>Every exchange has a baseline.</p>
            <p>Transaction activity moves up and down every day, but each exchange follows its own pattern. By defining what normal activity looks like, unusual movements become easier to identify.</p>
            <p>Compare exchanges, explore anomalies, and investigate the activity that stands out.</p>
          </div>
          <div className="lp-cta-row">
            <button className="lp-btn-primary" onClick={() => onEnter('overview')}>
              View the findings <ArrowRight size={17} className="lp-btn-arrow" />
            </button>
            <button className="lp-btn-ghost" onClick={() => methodRef.current?.scrollIntoView({ behavior: 'smooth' })}>
              How it works
            </button>
          </div>
          <div className="lp-meta">
            <span>Ethereum&nbsp;L1</span><i /><span>5&nbsp;exchanges</span><i /><span>2015–2021</span><i /><span>DE-LSTM&nbsp;+&nbsp;3σ</span>
          </div>
        </div>

        {/* Live 3σ instrument */}
        <Reveal className="lp-instrument">
          <div className="lp-inst-head">
            <div className="lp-inst-title">
              <span className="lp-dot-live" />
              3σ detection · <strong>{ex.name}</strong>
            </div>
            <div className="lp-inst-chips">
              {EXCHANGES.map(e => (
                <button key={e.id} className={`lp-chip ${e.id === exId ? 'on' : ''}`} onClick={() => setExId(e.id)}>
                  {e.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="lp-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="lpFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ex.color} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={ex.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5b667a' }} tickFormatter={s => (s || '').slice(2, 7)} minTickGap={44} axisLine={false} tickLine={false} />
                <YAxis hide domain={[0, 'dataMax']} />
                <Tooltip
                  cursor={{ stroke: 'rgba(255,255,255,0.15)' }}
                  contentStyle={{ background: '#0b0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  formatter={v => [fmtUsd(v), 'Volume']}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <ReferenceLine y={upper} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.8}
                  label={{ value: '+3σ', position: 'right', fill: '#ef4444', fontSize: 11 }} />
                <Area type="monotone" dataKey="v" stroke={ex.color} strokeWidth={1.8} fill="url(#lpFill)"
                  animationDuration={1400} />
                {flagged.map((d, i) => (
                  <ReferenceDot key={i} x={d.date} y={d.v} r={5} fill="#ef4444" stroke="#0b0f1a" strokeWidth={1.5} className="lp-anom" />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="lp-inst-foot">
            <div>
              <span className="lp-foot-num" style={{ color: '#f87171' }}>{flagged.length}</span>
              <span className="lp-foot-lbl">points beyond +3σ</span>
            </div>
            <div>
              <span className="lp-foot-num">{peak ? fmtUsd(peak.v) : '—'}</span>
              <span className="lp-foot-lbl">peak {peak ? `· ${peak.date}` : ''}</span>
            </div>
            <div>
              <span className="lp-foot-num">{(series.length).toLocaleString()}</span>
              <span className="lp-foot-lbl">days shown</span>
            </div>
          </div>

        </Reveal>
      </header>

      {/* Signal strip — what the study surfaced */}
      <section className="lp-signals">
        <Reveal className="lp-sec-head">
          <h2>What the study surfaced</h2>
          <p>Thirteen abnormal transaction-amount days across five exchanges — most trace to real policy events, a few remain unexplained.</p>
        </Reveal>
        <div className="lp-signal-rows">
          {EXCHANGES.map((e, i) => {
            const ev = EVENTS[e.id];
            return (
              <Reveal key={e.id} delay={i * 60}>
                <button className="lp-signal-row" onClick={() => onEnter('overview')}>
                  <span className="lp-sig-ex"><span className="lp-sig-swatch" style={{ background: e.color }} />{e.name}</span>
                  <span className="lp-sig-count">{ev.count} <em>flagged</em></span>
                  <span className="lp-sig-when">{ev.when}</span>
                  <span className="lp-sig-cause">{ev.cause}</span>
                  <ArrowUpRight size={16} className="lp-sig-arrow" />
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Method — editorial numbered sequence */}
      <section className="lp-method" ref={methodRef}>
        <Reveal className="lp-sec-head">
          <h2>Four steps, end to end</h2>
          <p>Click any step to open it in the findings.</p>
        </Reveal>
        <div className="lp-steps">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 70}>
              <button className="lp-step" onClick={() => onEnter(s.tab)}>
                <span className="lp-step-n">{s.n}</span>
                <span className="lp-step-t">{s.t}</span>
                <span className="lp-step-d">{s.d}</span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Benchmarks — measured, not estimated */}
      <section className="lp-bench">
        <Reveal className="lp-bench-grid">
          <div className="lp-bench-copy">
            <h2>Measured, not estimated</h2>
            <p>
              Every number here was produced by re-running the models and recording RMSE on held-out data —
              no invented accuracy scores. It’s a hard, noisy target, and the ranking is honest.
            </p>
            <button className="lp-btn-ghost" onClick={() => onEnter('models')}>Full benchmarks <ArrowRight size={15} /></button>
          </div>
          <div className="lp-bench-bars">
            {rmseRows.map(r => (
              <div key={r.name} className={`lp-bar-row ${r.proposed ? 'proposed' : ''}`}>
                <span className="lp-bar-name">{r.name}{r.proposed && <em>proposed</em>}</span>
                <span className="lp-bar-track"><span className="lp-bar-fill" style={{ width: `${(r.val / rmseMax) * 100}%`, background: r.color }} /></span>
                <span className="lp-bar-val">{r.val.toFixed(3)}</span>
              </div>
            ))}
            <span className="lp-bar-axis">Mean RMSE across 5 exchanges</span>
          </div>
        </Reveal>
      </section>

      {/* Closing */}
      <section className="lp-closing">
        <Reveal>
          <h2>See where the anomalies fell.</h2>
          <button className="lp-btn-primary lg" onClick={() => onEnter('overview')}>
            Enter the findings <ArrowRight size={18} className="lp-btn-arrow" />
          </button>
        </Reveal>
      </section>

      <footer className="lp-footer">
        <span className="lp-wordmark sm"><span className="lp-mark" /> Exchange Anomaly Detection</span>
        <span className="lp-foot-meta">DE-LSTM + Attention · 3σ rule · {AVAILABLE_MODELS.length} models · {EXCHANGES.length} exchanges</span>
      </footer>
    </div>
  );
}
