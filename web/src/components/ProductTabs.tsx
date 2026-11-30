import { useMemo, useState } from 'react';
import {
  brandSearchLinks,
  buildBizReport,
  buildBrandReport,
  buildLuckyReport,
  buildPeopleReport,
  computeChart,
  EVENT_TYPES,
  type BrandPayload,
  type BizPayload,
  type ChartFacts,
  type LuckyPayload,
  type PeoplePayload,
  type ProductReport,
} from '@engine';
import { ReportBody } from './ReportBody';
import { elClass } from './ui';
import type { FormState } from '../types';

type TabKey = 'biz40' | 'people' | 'lucky' | 'brand';

const TABS: { key: TabKey; num: string; label: string }[] = [
  { key: 'biz40', num: '01', label: '대표 사주 · 업종' },
  { key: 'people', num: '02', label: '사람 궁합' },
  { key: 'lucky', num: '03', label: '개업일 · 월별 흐름' },
  { key: 'brand', num: '04', label: '브랜드 가이드' },
];

export function ProductTabs({
  chart,
  form,
  partner,
  partnerName,
  onPartner,
  onPrint,
}: {
  chart: ChartFacts;
  form: FormState;
  partner: ChartFacts | null;
  partnerName: string;
  onPartner: (c: ChartFacts | null, name: string) => void;
  onPrint: () => void;
}) {
  const [tab, setTab] = useState<TabKey>('biz40');
  const [eventKey, setEventKey] = useState('open');
  const [showEvidence, setShowEvidence] = useState(true);
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});

  const biz = useMemo(() => buildBizReport(chart, form.industry), [chart, form.industry]);
  const lucky = useMemo(() => buildLuckyReport(chart, eventKey), [chart, eventKey]);
  const brand = useMemo(() => buildBrandReport(chart, form.industry), [chart, form.industry]);
  const people = useMemo(
    () => (partner ? buildPeopleReport(chart, partner, partnerName || '상대') : null),
    [chart, partner, partnerName],
  );

  const unlock = () => setUnlocked((u) => ({ ...u, [tab]: true }));
  const isUnlocked = !!unlocked[tab];

  return (
    <>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'on' : ''}`}
            onClick={() => setTab(t.key)}
          >
            <span className="tnum">{t.num}</span>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 14 }}>
        <button
          className={`btn btn-sm ${showEvidence ? 'btn-ghost' : ''}`}
          onClick={() => setShowEvidence((v) => !v)}
          style={{ opacity: showEvidence ? 1 : 0.55 }}
        >
          근거 태그 {showEvidence ? '켜짐' : '꺼짐'}
        </button>
        <button className="btn btn-sm" onClick={onPrint}>
          전체 리포트 인쇄 / PDF
        </button>
      </div>

      {tab === 'biz40' && <BizPanel report={biz} unlocked={isUnlocked} showEvidence={showEvidence} onUnlock={unlock} />}
      {tab === 'people' && (
        <PeoplePanel
          report={people}
          partner={partner}
          form={form}
          onPartner={onPartner}
          unlocked={isUnlocked}
          showEvidence={showEvidence}
          onUnlock={unlock}
        />
      )}
      {tab === 'lucky' && (
        <LuckyPanel
          report={lucky}
          eventKey={eventKey}
          setEventKey={setEventKey}
          unlocked={isUnlocked}
          showEvidence={showEvidence}
          onUnlock={unlock}
        />
      )}
      {tab === 'brand' && <BrandPanel report={brand} unlocked={isUnlocked} showEvidence={showEvidence} onUnlock={unlock} />}
    </>
  );
}

/* ---------------------------------- 공통 ---------------------------------- */

function PanelHead({
  title,
  subtitle,
  grade,
}: {
  title: string;
  subtitle: string;
  grade?: string;
}) {
  return (
    <div className="product-head">
      <div>
        <h3>{title}</h3>
        <p className="sub">{subtitle}</p>
      </div>
      {grade && <span className="grade-badge">{grade}</span>}
    </div>
  );
}

function Gauge({ score, label }: { score: number; label: string }) {
  return (
    <div className="gauge-ring" style={{ background: `conic-gradient(#c9a961 ${score * 3.6}deg, rgba(255,255,255,.07) 0)` }}>
      <div>
        <span>{score}</span>
        <small>{label}</small>
      </div>
    </div>
  );
}

/* ---------------------------------- 01 ---------------------------------- */

function BizPanel({
  report,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  report: ProductReport<BizPayload>;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  const fit = report.payload.industryFit;
  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} grade={report.grade} />
      <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <Gauge score={fit.score} label={fit.grade} />
        <div className="gauge-body">
          <h4 style={{ fontSize: 15, marginBottom: 6 }}>
            {fit.industry.label} · {fit.grade}
          </h4>
          <p className="small">
            업종 오행 {fit.industry.elements[0]}·{fit.industry.elements[1]} · 주요 결정 포인트: {fit.industry.decisionPoints[0]}
          </p>
          <div className="notes" style={{ marginTop: 8 }}>
            {fit.industry.traits.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
      <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
    </div>
  );
}

/* ---------------------------------- 02 ---------------------------------- */

function PeoplePanel({
  report,
  partner,
  form,
  onPartner,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  report: ProductReport<PeoplePayload> | null;
  partner: ChartFacts | null;
  form: FormState;
  onPartner: (c: ChartFacts | null, name: string) => void;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  if (!partner || !report) {
    return (
      <div>
        <PanelHead title="동업자 · 핵심 인재 궁합" subtitle="두 번째 사람의 생년월일만 넣으면 됩니다" />
        <PartnerForm form={form} onPartner={onPartner} />
      </div>
    );
  }
  const c = report.payload.compat;
  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} grade={report.grade} />
      <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <Gauge score={c.score} label={c.grade} />
        <div className="gauge-body">
          <h4 style={{ fontSize: 15, marginBottom: 6 }}>{c.headline}</h4>
          <div className="notes">
            <span className="tag">A {report.payload.nameA}</span>
            <span className="tag">B {report.payload.nameB}</span>
            <span className="tag">{partner.options.city} · {partner.solarDate}</span>
          </div>
          <button className="btn btn-sm btn-ghost" style={{ marginTop: 10, paddingLeft: 0 }} onClick={() => onPartner(null, '')}>
            다른 사람으로 다시
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>역할 배치</h3>
        <table className="role-table">
          <thead>
            <tr>
              <th>역할</th>
              <th>배치</th>
              <th>근거</th>
            </tr>
          </thead>
          <tbody>
            {c.roles.map((r) => (
              <tr key={r.role}>
                <td>{r.role}</td>
                <td>
                  <span className={`fit-badge fit-${r.fit}`}>{r.fit}</span>{' '}
                  <span className="micro">{r.owner}</span>
                </td>
                <td>{r.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
    </div>
  );
}

function PartnerForm({
  form,
  onPartner,
}: {
  form: FormState;
  onPartner: (c: ChartFacts | null, name: string) => void;
}) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('12:00');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'unknown'>('unknown');
  const [err, setErr] = useState<string | null>(null);

  const submit = () => {
    if (!birthDate) {
      setErr('상대의 생년월일을 입력해 주세요.');
      return;
    }
    try {
      const c = computeChart(
        {
          name: name.trim() || undefined,
          birthDate,
          birthTime: timeUnknown ? undefined : birthTime,
          timeUnknown,
          calendar: 'solar',
          isLeapMonth: false,
          gender,
          birthCity: '서울',
          longitude: 126.978,
        },
        { trueSolarTime: form.trueSolarTime, equationOfTime: form.equationOfTime, dayBoundary: form.dayBoundary },
      );
      setErr(null);
      onPartner(c, name.trim() || '상대');
    } catch (e) {
      setErr(e instanceof Error ? e.message : '계산하지 못했습니다.');
    }
  };

  return (
    <div className="partner-form">
      <h4>상대 사주 입력</h4>
      <p className="micro">동업자·채용 후보·거래처 담당자. 이름은 리포트 표기에만 씁니다.</p>
      <div className="partner-grid">
        <div className="field">
          <label>이름</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="김동업" />
        </div>
        <div className="field">
          <label>생년월일</label>
          <input type="date" value={birthDate} min="1900-01-01" max="2026-12-31" onChange={(e) => setBirthDate(e.target.value)} />
        </div>
        <div className="field">
          <label>출생 시간</label>
          <input type="time" value={birthTime} disabled={timeUnknown} onChange={(e) => setBirthTime(e.target.value)} />
          <label className="hint" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} style={{ accentColor: '#C9A961' }} />
            시간 모름
          </label>
        </div>
        <div className="field">
          <label>성별</label>
          <div className="seg">
            <button type="button" className={gender === 'male' ? 'on' : ''} onClick={() => setGender('male')}>
              남
            </button>
            <button type="button" className={gender === 'female' ? 'on' : ''} onClick={() => setGender('female')}>
              여
            </button>
          </div>
        </div>
      </div>
      {err && <div className="error">{err}</div>}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn btn-primary" onClick={submit}>
          궁합 계산
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------- 03 ---------------------------------- */

function LuckyPanel({
  report,
  eventKey,
  setEventKey,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  report: ProductReport<LuckyPayload>;
  eventKey: string;
  setEventKey: (k: string) => void;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  const p = report.payload;
  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} />
      <div className="seg" style={{ marginBottom: 16 }}>
        {EVENT_TYPES.map((e) => (
          <button key={e.key} className={eventKey === e.key ? 'on' : ''} onClick={() => setEventKey(e.key)}>
            {e.label}
          </button>
        ))}
      </div>

      <div className="card">
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>후보일 요약</h3>
        <p className="micro" style={{ marginBottom: 14 }}>
          향후 90일 · 12신 선호와 대표 일간의 합·충을 함께 본 결과
        </p>
        <div className="day-list">
          {p.best.map((d) => (
            <div className="day-row best" key={d.date}>
              <div className="day-date">
                {d.date}
                <small>{d.weekday}요일 · {d.ganji}</small>
              </div>
              <div className="day-mid">
                <b>12신 {d.officer}</b>
                {d.isHwangdo ? ' · 황도' : ''}
                {d.isSonEomneun ? ' · 손없는 날' : ''}
                <div className="micro" style={{ marginTop: 2 }}>{d.lunarLabel}</div>
              </div>
              <div className="day-score">
                <b>{d.score}</b>
                <div className="micro">점</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>주의할 날</h3>
        <p className="micro" style={{ marginBottom: 14 }}>
          같은 90일 안에서 조건이 가장 나쁜 날
        </p>
        <div className="day-list">
          {p.avoid.map((d) => (
            <div className="day-row" key={d.date}>
              <div className="day-date">
                {d.date}
                <small>{d.weekday}요일 · {d.ganji}</small>
              </div>
              <div className="day-mid">
                <b style={{ color: '#d99a8b' }}>12신 {d.officer}</b>
                <div className="micro" style={{ marginTop: 2 }}>{d.cautions[0] ?? '대표 일간과의 관계가 나쁩니다.'}</div>
              </div>
              <div className="day-score">{d.score}</div>
            </div>
          ))}
        </div>
      </div>

      <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
    </div>
  );
}

/* ---------------------------------- 04 ---------------------------------- */

function BrandPanel({
  report,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  report: ProductReport<BrandPayload>;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  const g = report.payload.guide;
  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} grade={`용신 ${g.element}`} />

      <div className="card">
        <h3 style={{ fontSize: 18, marginBottom: 14 }}>팔레트 3안</h3>
        <div className="palette-list">
          {g.palettes.map((p) => (
            <div className="palette" key={p.name}>
              <h6>{p.name}</h6>
              <p>{p.note}</p>
              <div className="swatches">
                {p.colors.map((c) => (
                  <div className="swatch" key={c.role} style={{ background: c.hex }} title={`${c.role} ${c.hex}`} />
                ))}
              </div>
              <div className="palette-legend">
                {p.colors.map((c) => (
                  <div key={c.role}>
                    <i style={{ background: c.hex }} />
                    <span>{c.role}</span>
                    <code>{c.hex}</code>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>상호 후보 10</h3>
        <p className="micro" style={{ marginBottom: 14 }}>
          첫소리 오행까지 확인했습니다. 상표 등록 가능성은 판단하지 않습니다.
        </p>
        <div className="name-list">
          {g.names.map((n) => (
            <div className="name-item" key={n.name}>
              <b>{n.name}</b>
              <div className="meta">
                <div>
                  <span className={elClass(n.element)}>{n.element}</span> · <em>{n.match}</em>
                </div>
                <a
                  href={brandSearchLinks(n.name)[0].url}
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ color: '#9AA0AB', textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,.15)' }}
                >
                  키프리스 검색
                </a>
              </div>
            </div>
          ))}
        </div>
        <div className="notes" style={{ marginTop: 14 }}>
          <a className="tag" href={brandSearchLinks(g.names[0].name)[1].url} target="_blank" rel="noreferrer noopener" style={{ textDecoration: 'none' }}>
            도메인 확인
          </a>
          <a className="tag" href={brandSearchLinks(g.names[0].name)[2].url} target="_blank" rel="noreferrer noopener" style={{ textDecoration: 'none' }}>
            네이버 검색
          </a>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>톤 3안</h3>
        {g.tones.map((t) => (
          <div key={t.name} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <strong style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</strong>
              {t.keywords.map((k) => (
                <span className="tag" key={k}>
                  {k}
                </span>
              ))}
            </div>
            <p className="small" style={{ marginTop: 6 }}>
              {t.note}
            </p>
          </div>
        ))}
        <div className="notes">
          {g.palettes[0].colors.map((c) => (
            <span className="tag" key={c.role} style={{ borderColor: 'rgba(255,255,255,.1)' }}>
              <i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: c.hex, marginRight: 6 }} />
              {c.role} {c.label}
            </span>
          ))}
        </div>
      </div>

      <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
    </div>
  );
}
