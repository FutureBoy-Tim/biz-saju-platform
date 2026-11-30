import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { Element } from '@engine';
import type { LuckyDay } from '@engine';
import { ELEMENTS, elHex } from './ui';

/* ------------------------------------------------------------------ */
/* 측정 훅 — SVG를 화면 폭에 맞춰 픽셀 단위로 그린다(작은 화면에서 글자가 뭉개지지 않게) */
/* ------------------------------------------------------------------ */

function useWidth<T extends HTMLElement>(): [RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/* ------------------------------------------------------------------ */
/* 오행 오각형 레이더                                                   */
/* ------------------------------------------------------------------ */

const RADAR_ANGLES = [-90, -18, 54, 126, 198];

function polar(cx: number, cy: number, r: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
}

function polyPoints(cx: number, cy: number, r: number, values?: number[]) {
  return RADAR_ANGLES.map((a, i) => {
    const rr = values ? Math.max(2, (values[i] ?? 0) * r) : r;
    return polar(cx, cy, rr, a).join(',');
  }).join(' ');
}

export function ElementRadar({
  percent,
  yongsin,
  helper,
  deficient,
  excess,
}: {
  percent: Record<Element, number>;
  yongsin: Element;
  helper: Element;
  deficient: Element[];
  excess: Element[];
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const size = Math.max(240, Math.min(width || 320, 320));
  const cx = size / 2;
  const cy = size / 2 + 2;
  const R = size / 2 - 58;

  const values = ELEMENTS.map((e) => percent[e]);
  const max = Math.max(40, Math.ceil(Math.max(...values) / 10) * 10);
  const rel = values.map((v) => Math.min(1, v / max));
  const baseR = (20 / max) * R;

  return (
    <div className="radar" ref={ref} style={{ height: size }}>
      {width > 0 && (
        <svg width={size} height={size} role="img" aria-label="오행 분포 오각형 차트">
          <defs>
            <radialGradient id="radar-fill" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#E7D3A4" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#C6A667" stopOpacity="0.07" />
            </radialGradient>
          </defs>

          {/* 격자 */}
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <polygon
              key={f}
              points={polyPoints(cx, cy, R * f)}
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth={1}
            />
          ))}
          {/* 균형 기준선 20% */}
          <polygon
            points={polyPoints(cx, cy, baseR)}
            fill="none"
            stroke="rgba(198,166,103,0.32)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          {RADAR_ANGLES.map((a) => {
            const [x, y] = polar(cx, cy, R, a);
            return <line key={a} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.055)" strokeWidth={1} />;
          })}

          {/* 데이터 */}
          <polygon points={polyPoints(cx, cy, R, rel)} fill="url(#radar-fill)" stroke="#D9BE83" strokeWidth={1.4} />
          {ELEMENTS.map((e, i) => {
            const [x, y] = polar(cx, cy, Math.max(3, rel[i] * R), RADAR_ANGLES[i]);
            const isMarked = e === yongsin || e === helper;
            return (
              <g key={e}>
                {isMarked && (
                  <circle
                    cx={x}
                    cy={y}
                    r={7}
                    fill="none"
                    stroke={e === yongsin ? '#E7D3A4' : 'rgba(217,190,131,0.55)'}
                    strokeWidth={1.2}
                    strokeDasharray={e === yongsin ? undefined : '2 2'}
                  />
                )}
                <circle cx={x} cy={y} r={3.4} fill={elHex(e)} stroke="#0A0C11" strokeWidth={1.2} />
                {excess.includes(e) && <circle cx={x} cy={y} r={9.5} fill="none" stroke={elHex(e)} strokeOpacity={0.28} />}
              </g>
            );
          })}

          {/* 라벨 — 이름 + 비율만. 용신·희신은 꼭짓점 표시로 읽는다. */}
          {ELEMENTS.map((e, i) => {
            const a = RADAR_ANGLES[i];
            const [lx, ly] = polar(cx, cy, R + 22, a);
            const anchor = Math.abs(lx - cx) < 6 ? 'middle' : lx < cx ? 'end' : 'start';
            const [dx, dy] = polar(cx, cy, baseR, a);
            return (
              <g key={`label-${e}`}>
                {deficient.includes(e) && (
                  <circle cx={dx} cy={dy} r={2.6} fill="none" stroke={elHex(e)} strokeOpacity={0.7} strokeWidth={1.2} />
                )}
                <text x={lx} y={ly} textAnchor={anchor} fontSize={12} fill={elHex(e)} fontWeight={600}>
                  {e}
                </text>
                <text x={lx} y={ly + 13} textAnchor={anchor} fontSize={10} fill="#8E95A2">
                  {percent[e]}%
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 원형 게이지                                                          */
/* ------------------------------------------------------------------ */

export function ScoreRing({
  score,
  label,
  caption = '100점 만점',
  size = 156,
}: {
  score: number;
  label: string;
  caption?: string;
  size?: number;
}) {
  const r = size / 2 - 14;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const dash = (pct / 100) * c;
  const inner = r - 13;
  const innerC = 2 * Math.PI * inner;

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label} ${score}점`}>
        <defs>
          <linearGradient id={`ring-${score}-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E7D3A4" />
            <stop offset="55%" stopColor="#C6A667" />
            <stop offset="100%" stopColor="#8E6F35" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={6} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#ring-${score}-${size})`}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={inner - 6}
          fill="none"
          stroke={`rgba(217,190,131,0.28)`}
          strokeWidth={1}
          strokeDasharray={`${(pct / 100) * (2 * Math.PI * (inner - 6))} ${innerC}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring-text">
        <span className="score-num">{score}</span>
        <span className="score-label">{label}</span>
        <span className="score-caption">{caption}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 월별 흐름 — 막대 + 꺾은선                                               */
/* ------------------------------------------------------------------ */

export interface MonthPoint {
  month: string;
  label: string;
  value: number;
  top: number;
  pillar: string;
  tenGod: string;
}

export function MonthFlow({ data, height = 210 }: { data: MonthPoint[]; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  if (!data.length) return null;

  const padL = 30;
  const padR = 12;
  const padT = 22;
  const padB = 46;
  const w = Math.max(260, width || 520);
  const plotW = w - padL - padR;
  const plotH = height - padT - padB;
  const values = data.map((d) => d.value);
  const lo = Math.max(0, Math.floor((Math.min(...values) - 6) / 10) * 10);
  const hi = Math.min(100, Math.ceil((Math.max(...values) + 6) / 10) * 10);
  const span = Math.max(20, hi - lo);
  const y = (v: number) => padT + plotH - ((v - lo) / span) * plotH;
  const slot = plotW / data.length;
  const barW = Math.min(38, slot * 0.44);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  const linePts = data.map((d, i) => [padL + slot * i + slot / 2, y(d.value)] as const);
  const linePath = linePts.map(([x, yy], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yy.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${linePts[linePts.length - 1][0].toFixed(1)},${(padT + plotH).toFixed(1)} L${linePts[0][0].toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
  const bestIdx = values.indexOf(Math.max(...values));

  return (
    <div className="month-flow" ref={ref} style={{ height }}>
      {width > 0 && (
        <svg width={w} height={height} role="img" aria-label="월별 흐름 차트">
          <defs>
            <linearGradient id="mf-bar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D9BE83" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#8E6F35" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="mf-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D9BE83" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#D9BE83" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((f) => {
            const v = lo + span * (1 - f);
            return (
              <g key={f}>
                <line x1={padL} y1={padT + plotH * f} x2={w - padR} y2={padT + plotH * f} stroke="rgba(255,255,255,0.06)" />
                <text x={padL - 8} y={padT + plotH * f + 3.5} textAnchor="end" fontSize={10} fill="#6F7684">
                  {Math.round(v)}
                </text>
              </g>
            );
          })}

          {/* 월평균 기준선 */}
          <line
            x1={padL}
            y1={y(avg)}
            x2={w - padR}
            y2={y(avg)}
            stroke="rgba(198,166,103,0.28)"
            strokeDasharray="4 4"
          />

          {data.map((d, i) => {
            const x = padL + slot * i + slot / 2;
            const isBest = i === bestIdx;
            return (
              <g
                key={d.month}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className="mf-col"
              >
                <rect
                  x={x - slot / 2}
                  y={padT - 6}
                  width={slot}
                  height={plotH + 12}
                  fill={hover === i ? 'rgba(255,255,255,0.03)' : 'transparent'}
                />
                <rect
                  x={x - barW / 2}
                  y={y(d.value)}
                  width={barW}
                  height={Math.max(2, padT + plotH - y(d.value))}
                  rx={3}
                  fill={isBest ? 'url(#mf-bar)' : 'rgba(255,255,255,0.09)'}
                  stroke={isBest ? 'rgba(217,190,131,0.55)' : 'rgba(255,255,255,0.06)'}
                />
                <text x={x} y={y(d.value) - 7} textAnchor="middle" fontSize={11} fill={isBest ? '#E7D3A4' : '#9AA1AE'}>
                  {d.value}
                </text>
                <text x={x} y={height - padB + 15} textAnchor="middle" fontSize={11} fill="#D6D3CC">
                  {d.label}
                </text>
                <text x={x} y={height - padB + 29} textAnchor="middle" fontSize={10} fill="#6F7684">
                  {d.pillar}·{d.tenGod}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#mf-area)" />
          <path d={linePath} fill="none" stroke="#D9BE83" strokeWidth={1.6} strokeLinejoin="round" />
          {linePts.map(([x, yy], i) => (
            <circle
              key={i}
              cx={x}
              cy={yy}
              r={hover === i ? 4 : 2.6}
              fill={hover === i ? '#E7D3A4' : '#0C0F15'}
              stroke="#D9BE83"
              strokeWidth={1.4}
            />
          ))}
        </svg>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 길일 캘린더 — 실제 월 그리드 + 날짜별 점수·배지                          */
/* ------------------------------------------------------------------ */

function tier(score: number): string {
  if (score >= 78) return 's4';
  if (score >= 68) return 's3';
  if (score >= 58) return 's2';
  if (score >= 48) return 's1';
  return 's0';
}

const WD = ['일', '월', '화', '수', '목', '금', '토'];

export function AuspiciousCalendar({
  days,
  bestDates,
  months = 3,
}: {
  days: LuckyDay[];
  bestDates: string[];
  months?: number;
}) {
  const groups = useMemo(() => {
    const map = new Map<string, LuckyDay[]>();
    for (const d of days) {
      const key = d.date.slice(0, 7);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(d);
    }
    return [...map.entries()].filter(([, list]) => list.length >= 10).slice(0, months);
  }, [days, months]);

  const [selected, setSelected] = useState<string>(bestDates[0] ?? days[0]?.date ?? '');
  const sel = days.find((d) => d.date === selected) ?? days[0];

  return (
    <div className="cal-wrap">
      <div className="cal-months">
        {groups.map(([key, list]) => {
          const [y, m] = key.split('-');
          const first = list[0];
          const offset = new Date(`${first.date}T00:00:00Z`).getUTCDay();
          return (
            <div className="cal-month" key={key}>
              <div className="cal-month-head">
                <span className="cal-month-title">
                  {y}. {Number(m)}월
                </span>
                <span className="micro">황도 {list.filter((d) => d.isHwangdo).length}일</span>
              </div>
              <div className="cal-grid cal-grid-head">
                {WD.map((w) => (
                  <span key={w} className={`cal-wd ${w === '일' ? 'sun' : w === '토' ? 'sat' : ''}`}>
                    {w}
                  </span>
                ))}
              </div>
              <div className="cal-grid">
                {Array.from({ length: offset }).map((_, i) => (
                  <span key={`b-${i}`} />
                ))}
                {list.map((d) => {
                  const day = Number(d.date.slice(8, 10));
                  const isBest = bestDates.includes(d.date);
                  const isSel = d.date === selected;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      className={`cal-cell ${tier(d.score)} ${isBest ? 'best' : ''} ${isSel ? 'sel' : ''}`}
                      onClick={() => setSelected(d.date)}
                      title={`${d.date} ${d.ganji}일 · 12신 ${d.officer} · ${d.score}점`}
                    >
                      <span className="cal-day">{day}</span>
                      <span className="cal-marks">
                        {d.isHwangdo && <i className="mark-hwang" title="황도일" />}
                        {d.isSonEomneun && <i className="mark-son" title="손없는 날" />}
                        {isBest && <i className="mark-best" title="추천일" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="cal-legend">
        <span>
          <i className="mark-hwang" /> 황도일
        </span>
        <span>
          <i className="mark-son" /> 손없는 날
        </span>
        <span>
          <i className="mark-best" /> 추천일
        </span>
        <span className="cal-scale">
          낮음
          {['s0', 's1', 's2', 's3', 's4'].map((t) => (
            <i key={t} className={`scale-cell ${t}`} />
          ))}
          높음
        </span>
      </div>

      {sel && (
        <div className="cal-detail">
          <div className="cal-detail-head">
            <div>
              <span className="micro">
                {sel.date} ({sel.weekday})
              </span>
              <strong>
                {sel.ganji}일 · 12신 {sel.officer}
              </strong>
            </div>
            <div className="cal-detail-score">
              <b>{sel.score}</b>
              <span>점</span>
            </div>
          </div>
          <div className="notes">
            <span className="tag">{sel.lunarLabel}</span>
            {sel.isHwangdo && <span className="tag tag-gold">황도일</span>}
            {sel.isSonEomneun && <span className="tag">손없는 날</span>}
            {bestDates.includes(sel.date) && <span className="tag tag-gold">추천일</span>}
          </div>
          <ul className="cal-reasons">
            {[...sel.reasons.map((r) => r.text), ...sel.cautions].slice(0, 3).map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 오행 정밀 게이지 (기준선 20% 표시)                                     */
/* ------------------------------------------------------------------ */

export function ElementGauge({
  percent,
  yongsin,
  helper,
  deficient,
  excess,
}: {
  percent: Record<Element, number>;
  yongsin: Element;
  helper: Element;
  deficient: Element[];
  excess: Element[];
}) {
  const max = Math.max(40, Math.ceil(Math.max(...ELEMENTS.map((e) => percent[e])) / 10) * 10);
  return (
    <div className="el-gauge">
      {ELEMENTS.map((e) => {
        const v = percent[e];
        return (
          <div className="el-gauge-row" key={e}>
            <span className="el-gauge-name" style={{ color: elHex(e) }}>
              {e}
            </span>
            <div className="el-gauge-track">
              <i className="el-gauge-fill" style={{ width: `${(v / max) * 100}%`, background: elHex(e) }} />
              <i className="el-gauge-base" style={{ left: `${(20 / max) * 100}%` }} title="균형 기준 20%" />
            </div>
            <span className="el-gauge-val">{v}%</span>
            <span className="el-gauge-mark">
              {e === yongsin ? <em className="mk-yong">용신</em> : e === helper ? <em className="mk-helper">희신</em> : null}
              {excess.includes(e) && <em className="mk-over">과다</em>}
              {deficient.includes(e) && <em className="mk-under">부족</em>}
            </span>
          </div>
        );
      })}
      <p className="micro el-gauge-note">점선은 균형 기준 20%. 지장간 비중까지 반영한 값입니다.</p>
    </div>
  );
}
