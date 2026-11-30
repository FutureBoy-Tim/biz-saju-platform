import { useMemo, useState } from 'react';
import {
  brandSearchLinks,
  buildBizReport,
  buildBrandReport,
  buildLuckyReport,
  buildPeopleReport,
  computeChart,
  computeLuckyDays,
  EVENT_TYPES,
  type BrandPayload,
  type BizPayload,
  type ChartFacts,
  type LuckyPayload,
  type PeoplePayload,
  type ProductReport,
} from '@engine';
import { ReportBody } from './ReportBody';
import { AuspiciousCalendar, MonthFlow, ScoreRing, type MonthPoint } from './charts';
import { Checklist, ElementBadge } from './ui';
import type { FormState } from '../types';

type TabKey = 'biz40' | 'people' | 'lucky' | 'brand';

const TABS: { key: TabKey; num: string; label: string; short: string }[] = [
  { key: 'biz40', num: '01', label: '대표 사주 · 업종', short: '업종' },
  { key: 'people', num: '02', label: '사람 궁합', short: '궁합' },
  { key: 'lucky', num: '03', label: '개업일 · 월별 흐름', short: '길일' },
  { key: 'brand', num: '04', label: '브랜드 가이드', short: '브랜드' },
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
    <section className="block block-lg" id="products">
      <div className="tabs-bar">
        <div className="tabs" role="tablist" aria-label="리포트 상품">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              className={`tab ${tab === t.key ? 'on' : ''}`}
              onClick={() => setTab(t.key)}
            >
              <span className="tnum">{t.num}</span>
              <span className="tab-full">{t.label}</span>
              <span className="tab-short">{t.short}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar">
        <span className="micro">체험판 · 결제 없이 전체 열람</span>
        <span className="spacer" />
        <button
          type="button"
          className={`switch ${showEvidence ? 'on' : ''}`}
          aria-pressed={showEvidence}
          onClick={() => setShowEvidence((v) => !v)}
        >
          <i aria-hidden />
          <span>근거 태그</span>
        </button>
        <button className="btn btn-sm" onClick={onPrint}>
          PDF · 인쇄
        </button>
      </div>

      {tab === 'biz40' && (
        <BizPanel chart={chart} report={biz} unlocked={isUnlocked} showEvidence={showEvidence} onUnlock={unlock} />
      )}
      {tab === 'people' && (
        <PeoplePanel
          chart={chart}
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
          chart={chart}
          report={lucky}
          eventKey={eventKey}
          setEventKey={setEventKey}
          unlocked={isUnlocked}
          showEvidence={showEvidence}
          onUnlock={unlock}
        />
      )}
      {tab === 'brand' && <BrandPanel report={brand} unlocked={isUnlocked} showEvidence={showEvidence} onUnlock={unlock} />}
    </section>
  );
}

/* ---------------------------------- 공통 ---------------------------------- */

function PanelHead({ title, subtitle, grade, kicker }: { title: string; subtitle: string; grade?: string; kicker?: string }) {
  return (
    <div className="product-head">
      <div>
        {kicker ? <span className="eyebrow plain">{kicker}</span> : null}
        <h3 style={{ marginTop: 8 }}>{title}</h3>
        <p className="sub">{subtitle}</p>
      </div>
      {grade && <span className="grade-badge">{grade}</span>}
    </div>
  );
}

function MetricFacts({ items }: { items: { k: string; v: string }[] }) {
  return (
    <div className="metric-facts">
      {items.map((it) => (
        <div key={it.k}>
          <span>{it.k}</span>
          <b>{it.v}</b>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------- 01 ---------------------------------- */

function BizPanel({
  chart,
  report,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  chart: ChartFacts;
  report: ProductReport<BizPayload>;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  const fit = report.payload.industryFit;

  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} grade={report.grade} kicker="Industry Fit" />

      <div className="card card-gold">
        <div className="metric-card">
          <ScoreRing score={fit.score} label={fit.grade} />
          <div className="metric-body">
            <h4>
              {fit.industry.label} · {fit.grade}
            </h4>
            <p className="metric-sub">
              업종 중심 오행은 {fit.industry.elements[0]}, 보조는 {fit.industry.elements[1]}입니다. 원국의 용신 후보와 부족
              오행을 대조한 결과입니다.
            </p>
            <div className="notes" style={{ marginTop: 10 }}>
              {fit.industry.traits.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <MetricFacts
              items={[
                { k: '업종 오행', v: `${fit.industry.elements[0]} · ${fit.industry.elements[1]}` },
                { k: '적합도', v: `${fit.score}점` },
                { k: '주요 결정', v: fit.industry.decisionPoints[0] ?? '-' },
                { k: '판정', v: fit.grade },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="contrast">
        <div className="contrast-col synergy">
          <h5>
            <i /> 시너지 — 힘을 실을 곳
          </h5>
          <ul>
            {fit.reasons.slice(0, 4).map((r, i) => (
              <li key={i}>{r.text}</li>
            ))}
            {fit.reasons.length === 0 && <li>업종 오행과 원국의 방향이 크게 어긋나지 않는 조합입니다. 기본기를 먼저 확인하십시오.</li>}
          </ul>
        </div>
        <div className="contrast-col risk">
          <h5>
            <i /> 리스크 — 먼저 점검할 곳
          </h5>
          <ul>
            {fit.cautions.slice(0, 4).map((r, i) => (
              <li key={i}>{r.text}</li>
            ))}
            {fit.cautions.length === 0 && <li>두드러지는 주의 항목은 없습니다. 다만 점수는 적성 판정이 아닙니다.</li>}
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>실행 체크리스트</h3>
            <p className="micro">이번 분기에 확인할 세 가지. 체크 상태는 이 화면에서만 표시됩니다.</p>
          </div>
        </div>
        <Checklist
          id="biz"
          items={[
            `${fit.industry.decisionPoints[0] ?? '핵심 결정'}의 기한을 달력에 먼저 적습니다.`,
            `${fit.industry.decisionPoints[1] ?? '핵심 인력'}의 역할과 권한을 문서로 남깁니다.`,
            `용신 ${chart.yongsin.element} 기운을 쓰는 루틴 하나를 정합니다(사람·장소·시간 중 하나).`,
          ]}
        />
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>리포트 본문</h3>
            <p className="micro">{report.sections.length}개 섹션 · 문장마다 계산 근거가 붙습니다</p>
          </div>
        </div>
        <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
      </div>
    </div>
  );
}

/* ---------------------------------- 02 ---------------------------------- */

function PeoplePanel({
  chart,
  report,
  partner,
  form,
  onPartner,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  chart: ChartFacts;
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
        <PanelHead
          title="동업자 · 핵심 인재 궁합"
          subtitle="두 번째 사람의 생년월일만 넣으면 됩니다. 이름은 리포트 표기에만 씁니다."
          kicker="People Match"
        />
        <PartnerForm form={form} onPartner={onPartner} />
      </div>
    );
  }

  const c = report.payload.compat;
  const b = report.payload.chartB;

  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} grade={report.grade} kicker="People Match" />

      <div className="card card-gold">
        <h4 className="headline-quote">{c.headline}</h4>
        <div className="metric-card">
          <ScoreRing score={c.score} label={c.grade} />
          <div className="metric-body">
            <div className="duo">
              <div className="duo-person">
                <span className="dp-hanja">{chart.dayMaster.stemHanja}</span>
                <div>
                  <div className="dp-name">
                    {report.payload.nameA} <span className="dp-sub">대표</span>
                  </div>
                  <div className="dp-sub">
                    일간 {chart.dayMaster.stem}({chart.dayMaster.element}) · {chart.strength.label}
                  </div>
                </div>
              </div>
              <span className="duo-vs">VS</span>
              <div className="duo-person">
                <span className="dp-hanja">{b.dayMaster.stemHanja}</span>
                <div>
                  <div className="dp-name">
                    {report.payload.nameB} <span className="dp-sub">상대</span>
                  </div>
                  <div className="dp-sub">
                    일간 {b.dayMaster.stem}({b.dayMaster.element}) · {b.solarDate}
                  </div>
                </div>
              </div>
            </div>
            <MetricFacts
              items={[
                { k: '궁합 점수', v: `${c.score}점` },
                { k: '판정', v: c.grade },
                { k: '상대 일간', v: `${b.dayMaster.stem}(${b.dayMaster.element})` },
                { k: '상대 강약', v: b.strength.label },
              ]}
            />
            <button className="btn btn-sm btn-ghost" style={{ marginTop: 10, paddingLeft: 0 }} onClick={() => onPartner(null, '')}>
              다른 사람으로 다시 계산 →
            </button>
          </div>
        </div>
      </div>

      <div className="contrast">
        <div className="contrast-col synergy">
          <h5>
            <i /> 시너지
          </h5>
          <ul>
            {c.synergies.slice(0, 4).map((s, i) => (
              <li key={i}>{s.text}</li>
            ))}
          </ul>
        </div>
        <div className="contrast-col risk">
          <h5>
            <i /> 마찰 지점
          </h5>
          <ul>
            {c.frictions.slice(0, 4).map((s, i) => (
              <li key={i}>{s.text}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>역할 배치</h3>
            <p className="micro">각 역할은 두 사람의 십신 구조를 비교해 강한 쪽에 배치했습니다</p>
          </div>
        </div>
        <div className="role-grid">
          {c.roles.map((r) => (
            <div className="role-card" key={r.role}>
              <div className="role-card-top">
                <strong>{r.role}</strong>
                <span className={`fit-badge fit-${r.fit}`}>{r.fit}</span>
              </div>
              <span className="role-owner">{r.owner}</span>
              <p>{r.why}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>계약 전 확인</h3>
            <p className="micro">관계가 좋을 때 문서로 남겨야 하는 항목입니다</p>
          </div>
        </div>
        <Checklist id="people-contract" items={c.contractNotes.map((n) => n.text)} />
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>리포트 본문</h3>
            <p className="micro">
              두 사람의 원국을 함께 계산했습니다 · {b.pillars.year.ganji} {b.pillars.month.ganji} {b.pillars.day.ganji}
              {b.pillars.hour ? ` ${b.pillars.hour.ganji}` : ''}
            </p>
          </div>
        </div>
        <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
      </div>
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
      <p className="micro">동업자 · 채용 후보 · 거래처 담당자. 생년월일과 시간만 있으면 됩니다.</p>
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
          <label className="hint" style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} style={{ accentColor: '#9A7222' }} />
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
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
        <button className="btn btn-primary" onClick={submit}>
          궁합 계산
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------- 03 ---------------------------------- */

function LuckyPanel({
  chart,
  report,
  eventKey,
  setEventKey,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  chart: ChartFacts;
  report: ProductReport<LuckyPayload>;
  eventKey: string;
  setEventKey: (k: string) => void;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  const p = report.payload;
  // 월별 흐름은 이번 달 1일부터 6개월을 온전히 담고, 캘린더는 오늘 이후만 보여 준다.
  const { scan, future } = useMemo(() => {
    const now = new Date();
    const start = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1, 12, 0, 0));
    const scanned = computeLuckyDays(chart, eventKey, { from: start, days: 215 });
    const pad = (n: number) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    return { scan: scanned, future: scanned.days.filter((d) => d.date >= today) };
  }, [chart, eventKey]);

  const flow: MonthPoint[] = useMemo(() => {
    const agg = new Map<string, { sum: number; n: number; top: number }>();
    for (const d of scan.days) {
      const key = d.date.slice(0, 7);
      const cur = agg.get(key) ?? { sum: 0, n: 0, top: 0 };
      cur.sum += d.score;
      cur.n += 1;
      cur.top = Math.max(cur.top, d.score);
      agg.set(key, cur);
    }
    return p.months
      .filter((m) => agg.has(m.month))
      .slice(0, 6)
      .map((m) => {
        const a = agg.get(m.month)!;
        return {
          month: m.month,
          label: `${Number(m.month.slice(5, 7))}월`,
          value: Math.round(a.sum / Math.max(1, a.n)),
          top: a.top,
          pillar: m.pillar,
          tenGod: m.tenGod,
        } as MonthPoint;
      });
  }, [scan, p.months]);

  const bestIdx = flow.reduce((best, d, i) => (d.value > flow[best].value ? i : best), 0);
  const bestMonth = flow[bestIdx];

  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} kicker="Timing" />

      <div className="seg" style={{ marginBottom: 16, maxWidth: 520 }}>
        {EVENT_TYPES.map((e) => (
          <button key={e.key} className={eventKey === e.key ? 'on' : ''} onClick={() => setEventKey(e.key)}>
            {e.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>월별 경영 흐름 · 6개월</h3>
            <p className="micro">그 달 후보일 점수의 평균과 월운(절기 월건). 점선은 6개월 평균입니다.</p>
          </div>
          {bestMonth && (
            <span className="tag tag-gold">
              가장 좋은 달 · {bestMonth.label} ({bestMonth.value}점)
            </span>
          )}
        </div>
        <MonthFlow data={flow} />
        <div className="month-themes">
          {p.months.slice(0, 6).map((m) => (
            <div className={`month-theme ${m.month === bestMonth?.month ? 'on' : ''}`} key={m.month}>
              <div className="mt-top">
                <span className="mt-month">{Number(m.month.slice(5, 7))}월</span>
                <span className="mt-pillar">{m.pillar}</span>
                <span className="mt-god">{m.tenGod}</span>
              </div>
              <strong>{m.title}</strong>
              <p>{m.action}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>길일 캘린더</h3>
            <p className="micro">날짜를 누르면 그날의 일진·12신·근거를 볼 수 있습니다. 색이 진할수록 조건이 좋은 날입니다.</p>
          </div>
        </div>
        <AuspiciousCalendar days={future} bestDates={p.best.map((d) => d.date)} months={4} />
      </div>

      <div className="two-col" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12, marginTop: 12 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>추천일 5</h3>
              <p className="micro">향후 90일 · 간격을 둔 상위 후보</p>
            </div>
          </div>
          <div className="day-list">
            {p.best.map((d) => (
              <div className="day-row best" key={d.date}>
                <div className="day-date">
                  {d.date}
                  <small>
                    {d.weekday}요일 · {d.ganji}
                  </small>
                </div>
                <div className="day-mid">
                  <b>12신 {d.officer}</b>
                  {d.isHwangdo ? ' · 황도' : ''}
                  {d.isSonEomneun ? ' · 손없는 날' : ''}
                  <div className="micro">{d.lunarLabel}</div>
                </div>
                <div className="day-score">
                  <b>{d.score}</b>
                  <small>점</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>피할 날 3</h3>
              <p className="micro">같은 90일 안에서 조건이 가장 나쁜 날</p>
            </div>
          </div>
          <div className="day-list">
            {p.avoid.map((d) => (
              <div className="day-row" key={d.date}>
                <div className="day-date">
                  {d.date}
                  <small>
                    {d.weekday}요일 · {d.ganji}
                  </small>
                </div>
                <div className="day-mid">
                  <b style={{ color: '#A53A22' }}>12신 {d.officer}</b>
                  <div className="micro">{d.cautions[0] ?? '대표 일간과의 관계가 좋지 않습니다.'}</div>
                </div>
                <div className="day-score">{d.score}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>리포트 본문</h3>
            <p className="micro">{p.event.note}</p>
          </div>
        </div>
        <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
      </div>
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
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = hex;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* 복사 실패는 무시하고 표시만 한다 */
      }
      document.body.removeChild(ta);
    }
    setCopied(hex);
    window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1400);
  };

  return (
    <div>
      <PanelHead title={report.title} subtitle={report.subtitle} grade={`용신 ${g.element}`} kicker="Brand Guide" />

      <div className="card">
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>컬러 팔레트 3안</h3>
            <p className="micro">용신 {g.element} · 희신 {g.helper} 기운을 축으로 잡았습니다. 색을 누르면 HEX가 복사됩니다.</p>
          </div>
        </div>
        <div className="palette-list">
          {g.palettes.map((p, pi) => (
            <div className="palette" key={p.name}>
              <div className="palette-top">
                <div>
                  <h6>{p.name}</h6>
                  <p className="palette-note">{p.note}</p>
                </div>
              </div>
              <div className="swatches">
                {p.colors.map((c) => (
                  <button
                    type="button"
                    className={`swatch-card ${copied === c.hex ? 'copied' : ''}`}
                    key={`${p.name}-${c.role}`}
                    onClick={() => copy(c.hex)}
                    title={`${c.role} ${c.hex} 복사`}
                  >
                    <span className={`swatch-chip ${isLight(c.hex) ? 'light' : ''}`} style={{ background: c.hex }}>
                      <span>{c.label}</span>
                    </span>
                    <span className="swatch-meta">
                      <span className="swatch-role">{c.role}</span>
                      <span className="swatch-hex">
                        <code>{c.hex}</code>
                        <em>{copied === c.hex ? '복사됨' : '복사'}</em>
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              {pi === 0 && <MoodPreview colors={p.colors} />}
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>톤앤매너 3안</h3>
            <p className="micro">같은 팔레트라도 어떤 말투로 쓰는지에 따라 다르게 읽힙니다.</p>
          </div>
        </div>
        <div className="tone-grid">
          {g.tones.map((t, i) => {
            const pal = g.palettes[Math.min(i, g.palettes.length - 1)].colors;
            const grad = `linear-gradient(100deg, ${pal[0].hex}, ${pal[1].hex} 55%, ${pal[3].hex})`;
            return (
              <div className="tone-card" key={t.name}>
                <div className="tone-strip" style={{ background: grad }} />
                <div className="tone-body">
                  <strong>{t.name}</strong>
                  <p>{t.note}</p>
                  <div className="tone-keywords">
                    {t.keywords.map((k) => (
                      <span key={k}>{k}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>상호 후보 10</h3>
            <p className="micro">첫소리 오행(음령오행)까지 확인했습니다. 상표 등록 가능성은 판단하지 않습니다.</p>
          </div>
        </div>
        <div className="name-grid">
          {g.names.map((n) => (
            <div className="name-item" key={n.name}>
              <div className="nm">
                <b>{n.name}</b>
                <p className="meaning">{n.meaning}</p>
                <div className="notes" style={{ marginTop: 7 }}>
                  <ElementBadge element={n.element} />
                  <span className="tag tag-quiet">{n.match}</span>
                  {n.initial ? <span className="tag tag-quiet">첫소리 {n.initial}</span> : null}
                </div>
              </div>
              <div className="meta">
                <a href={brandSearchLinks(n.name)[0].url} target="_blank" rel="noreferrer noopener">
                  키프리스
                </a>
                <a href={brandSearchLinks(n.name)[2].url} target="_blank" rel="noreferrer noopener">
                  검색
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12, marginTop: 12 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>피할 표현</h3>
              <p className="micro">이 구조에서 특히 강하게 읽히는 말들</p>
            </div>
          </div>
          <div className="notes">
            {g.avoid.map((a) => (
              <span className="tag tag-warn" key={a}>
                {a}
              </span>
            ))}
          </div>
          <p className="small" style={{ marginTop: 14 }}>
            대신 “결정에 필요한 근거를 정리합니다”, “조건을 숫자로 확인합니다”처럼 무엇을 해 주는지로 말합니다.
          </p>
        </div>
        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>적용 예시</h3>
              <p className="micro">명함 · 간판 · 상세페이지에 바로 쓰는 문장</p>
            </div>
          </div>
          <ul className="apply-list">
            {g.applications.map((a) => (
              <li key={a.surface}>
                <span>{a.surface}</span>
                <p>{a.guide}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>리포트 본문</h3>
            <p className="micro">팔레트·상호·톤의 근거를 문장으로 확인합니다</p>
          </div>
        </div>
        <ReportBody report={report} unlocked={unlocked} showEvidence={showEvidence} onUnlock={onUnlock} />
      </div>
    </div>
  );
}

function isLight(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

function MoodPreview({ colors }: { colors: { hex: string; role: string; label: string }[] }) {
  const bg = colors[0]?.hex ?? '#FBF6EA';
  const primary = colors[1]?.hex ?? '#888';
  const accent = colors[3]?.hex ?? colors[2]?.hex ?? '#aaa';
  const ink = colors[4]?.hex ?? '#191815';
  return (
    <div className="mood-preview" style={{ marginTop: 14 }}>
      <div className="mood-canvas" style={{ background: bg, color: ink }}>
        <span className="mc-eyebrow">Brand Preview</span>
        <div>
          <div className="mc-title" style={{ color: ink }}>
            결정에 필요한 근거를
            <br />
            정리합니다
          </div>
        </div>
        <span className="mc-cta" style={{ background: primary, color: bg }}>
          상담 예약 <span style={{ opacity: 0.7 }}>→</span>
        </span>
      </div>
      <div className="mood-side">
        {colors.map((c) => (
          <div className="ms-row" key={c.role}>
            <i style={{ background: c.hex }} />
            <span>
              {c.role} · {c.label}
            </span>
            <code className="micro mono" style={{ marginLeft: 'auto' }}>
              {c.hex}
            </code>
          </div>
        ))}
        <div className="ms-row" style={{ marginTop: 2 }}>
          <span style={{ background: accent, width: 18, height: 4, borderRadius: 2, display: 'inline-block' }} />
          <span className="micro">강조선 · 포인트 컬러</span>
        </div>
      </div>
    </div>
  );
}
