import React from 'react';

// Decorative floating "coins" behind the landing content. Pure CSS, fixed layer,
// pointer-events: none — cannot affect page flow.
const COINS = [
  { g: 'Ξ', x: 6, y: 20, s: 84, v: 'eth', d: 0 },
  { g: '₿', x: 88, y: 16, s: 66, v: 'btc', d: 1.2 },
  { g: 'Ξ', x: 78, y: 68, s: 108, v: 'eth', d: 0.6 },
  { g: '◈', x: 15, y: 70, s: 58, v: 'violet', d: 2.1 },
  { g: '₿', x: 40, y: 88, s: 48, v: 'btc', d: 1.6 },
  { g: 'Ξ', x: 94, y: 46, s: 52, v: 'emerald', d: 0.9 },
  { g: '⬡', x: 2, y: 46, s: 46, v: 'blue', d: 2.6 },
  { g: 'Ξ', x: 52, y: 10, s: 44, v: 'blue', d: 1.9 },
  { g: '◇', x: 68, y: 92, s: 40, v: 'violet', d: 0.3 },
  { g: '₿', x: 30, y: 34, s: 40, v: 'btc', d: 2.3 },
];

export default function CryptoCoins() {
  return (
    <div className="lp-coins" aria-hidden="true">
      {COINS.map((c, i) => (
        <span
          key={i}
          className={`lp-coin v-${c.v}`}
          style={{
            left: `${c.x}%`, top: `${c.y}%`,
            width: c.s, height: c.s, fontSize: c.s * 0.42,
            animationDelay: `${c.d}s`,
            animationDuration: `${9 + (i % 5) * 1.6}s`,
          }}
        >
          {c.g}
        </span>
      ))}
    </div>
  );
}
