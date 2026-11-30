import type { CSSProperties } from 'react';

/* ------------------------------------------------------------------ */
/* 패철(나침반) 선화 — 배경 톤앤매너용 장식. 화면 낭독기에는 노출하지 않는다. */
/* ------------------------------------------------------------------ */

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'.split('');
const TRIGRAMS = ['乾', '艮', '坎', '震', '巽', '離', '坤', '兌'];

export function Compass({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const c = 210;
  const ring = (r: number, extra: Record<string, string | number> = {}) => (
    <circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth={1} {...extra} />
  );

  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i * 5 * Math.PI) / 180;
    const long = i % 9 === 0;
    const mid = i % 3 === 0;
    const r1 = 196;
    const r2 = long ? 178 : mid ? 186 : 191;
    return (
      <line
        key={`t${i}`}
        x1={c + Math.cos(a) * r1}
        y1={c + Math.sin(a) * r1}
        x2={c + Math.cos(a) * r2}
        y2={c + Math.sin(a) * r2}
        stroke="currentColor"
        strokeWidth={long ? 1.4 : 1}
      />
    );
  });

  const branchMarks = BRANCHES.map((ch, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180;
    const r = 163;
    return (
      <text
        key={ch}
        x={c + Math.cos(a) * r}
        y={c + Math.sin(a) * r + 4.6}
        textAnchor="middle"
        fontSize={13}
        fontFamily="var(--serif)"
        fill="currentColor"
        letterSpacing="0.04em"
      >
        {ch}
      </text>
    );
  });

  const trigramMarks = TRIGRAMS.map((ch, i) => {
    const a = ((i * 45 - 90) * Math.PI) / 180;
    const r = 132;
    return (
      <text
        key={ch}
        x={c + Math.cos(a) * r}
        y={c + Math.sin(a) * r + 4}
        textAnchor="middle"
        fontSize={11}
        fontFamily="var(--serif)"
        fill="currentColor"
      >
        {ch}
      </text>
    );
  });

  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = ((i * 45 - 90) * Math.PI) / 180;
    return (
      <line
        key={`s${i}`}
        x1={c + Math.cos(a) * 44}
        y1={c + Math.sin(a) * 44}
        x2={c + Math.cos(a) * 108}
        y2={c + Math.sin(a) * 108}
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="2 5"
      />
    );
  });

  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 420 420"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
    >
      {ring(206)}
      {ring(196)}
      {ticks}
      {ring(178)}
      {ring(172)}
      {branchMarks}
      {ring(150)}
      {trigramMarks}
      {ring(124, { strokeDasharray: '1 7', opacity: 0.9 })}
      {spokes}
      {ring(108)}
      {ring(78, { strokeDasharray: '4 6' })}
      {ring(44)}
      {ring(18)}
      <circle cx={c} cy={c} r={3} fill="currentColor" />
      <line x1={c} y1={8} x2={c} y2={58} stroke="currentColor" strokeWidth={1.2} />
      <line x1={c} y1={362} x2={c} y2={412} stroke="currentColor" strokeWidth={1} />
      <line x1={8} y1={c} x2={58} y2={c} stroke="currentColor" strokeWidth={1} />
      <line x1={362} y1={c} x2={412} y2={c} stroke="currentColor" strokeWidth={1} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 화면 전체에 깔리는 배경 — 한지 결 · 먹남색/금빛 번짐 · 패철 · 한자   */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  return (
    <div className="tone-backdrop" aria-hidden="true">
      <div className="tb-wash" />
      <Compass className="tb-compass" />
      <Compass className="tb-compass tb-compass-2" />
      <div className="tb-hanja">四柱八字</div>
      <div className="tb-hanja r">天干地支</div>
      <div className="tb-grain" />
    </div>
  );
}
