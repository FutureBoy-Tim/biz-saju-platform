import { useMemo } from 'react';
import {
  buildBizReport,
  buildBrandReport,
  buildLuckyReport,
  buildPeopleReport,
  freeDiagnosis,
  INDUSTRY_OPTIONS,
  type ChartFacts,
  type ProductReport,
} from '@engine';
import type { FormState } from '../types';

const ink = '#14161a';
const sub = '#4b5158';
const line = '#d9d9d9';

export function PrintReport({
  chart,
  form,
  partner,
  partnerName,
}: {
  chart: ChartFacts;
  form: FormState;
  partner: ChartFacts | null;
  partnerName: string;
}) {
  const reports = useMemo(() => {
    const list: ProductReport[] = [
      buildBizReport(chart, form.industry),
      ...(partner ? [buildPeopleReport(chart, partner, partnerName || '상대')] : []),
      buildLuckyReport(chart, 'open'),
      buildBrandReport(chart, form.industry),
    ];
    return list;
  }, [chart, form.industry, partner, partnerName]);

  const industry = INDUSTRY_OPTIONS.find((i) => i.key === form.industry);
  const name = chart.input.name?.trim() || '대표';
  const pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour];

  return (
    <div className="print-root" style={{ color: ink, background: '#fff', padding: '0 4mm' }}>
      <section style={{ borderBottom: `1px solid ${line}`, paddingBottom: 18, marginBottom: 18 }}>
        <div style={{ fontSize: 10, letterSpacing: '0.18em', color: '#8a6d2f' }}>FUTUREBOY BUSINESS SAJU</div>
        <h1 style={{ fontSize: 24, margin: '10px 0 6px', letterSpacing: '-0.02em' }}>
          {name}의 비즈니스 사주 리포트
        </h1>
        <p style={{ fontSize: 11, color: sub, margin: 0 }}>
          {industry?.label} · {chart.input.calendar === 'lunar' ? '음력' : '양력'} {chart.input.birthDate}{' '}
          {chart.input.timeUnknown ? '(시간 모름)' : chart.input.birthTime} · {chart.options.city} · 출력{' '}
          {new Date().toLocaleDateString('ko-KR')}
        </p>

        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          {pillars.map((p) =>
            p ? (
              <div key={p.label} style={{ border: `1px solid ${line}`, borderRadius: 8, padding: '10px 6px', textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 9, color: sub }}>{p.label}</div>
                <div style={{ fontSize: 20, fontFamily: 'monospace', lineHeight: 1.2 }}>{p.stemHanja}</div>
                <div style={{ fontSize: 20, fontFamily: 'monospace', lineHeight: 1.2 }}>{p.branchHanja}</div>
                <div style={{ fontSize: 9, color: sub, marginTop: 4 }}>
                  {p.tenGod} · {p.twelveStage}
                </div>
              </div>
            ) : (
              <div key="none" style={{ border: `1px dashed ${line}`, borderRadius: 8, padding: '10px 6px', textAlign: 'center', flex: 1, color: sub, fontSize: 10 }}>
                시주 제외
              </div>
            ),
          )}
        </div>

        <div style={{ marginTop: 12, fontSize: 10.5, color: sub, lineHeight: 1.7 }}>
          일간 {chart.dayMaster.stem}({chart.dayMaster.element}) · {chart.strength.label} · 용신 후보 {chart.yongsin.element} · 희신 후보{' '}
          {chart.yongsin.helper} · 세운 {chart.seyun.pillar}({chart.seyun.stemTenGod}) · 진태양시{' '}
          {chart.options.correctionMinutes}분 보정 · {chart.engine.library} {chart.engine.libraryVersion}
        </div>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, margin: '0 0 8px' }}>무료 3줄 진단</h2>
        {freeDiagnosis(chart).map((l, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 11.5, lineHeight: 1.7, margin: 0 }}>
              {i + 1}. {l.text}
            </p>
            <div style={{ fontSize: 9, color: '#5b6470', marginTop: 2 }}>근거: {l.evidence.join(' / ')}</div>
          </div>
        ))}
      </section>

      {reports.map((r) => (
        <section className="print-page" key={r.code} style={{ marginBottom: 18 }}>
          <h2 style={{ fontSize: 16, margin: '0 0 4px', paddingBottom: 6, borderBottom: `2px solid ${ink}` }}>
            {r.title}
            {r.grade ? ` — ${r.grade}` : ''}
          </h2>
          <p style={{ fontSize: 10, color: sub, margin: '6px 0 10px' }}>{r.subtitle}</p>
          {r.sections.map((sec) => (
            <div key={sec.id} style={{ marginBottom: 10 }}>
              <h3 style={{ fontSize: 11.5, margin: '8px 0 4px', color: '#2b3038' }}>{sec.title}</h3>
              {sec.sentences.map((s, i) => (
                <div key={i} style={{ marginBottom: 6 }}>
                  <p style={{ fontSize: 11, lineHeight: 1.65, margin: 0, color: ink }}>{s.text}</p>
                  <div style={{ fontSize: 8.5, color: '#5b6470', marginTop: 1 }}>근거: {s.evidence.join(' / ')}</div>
                </div>
              ))}
              {sec.note && <p style={{ fontSize: 8.5, color: sub, margin: '2px 0 0' }}>{sec.note}</p>}
            </div>
          ))}
        </section>
      ))}

      <section style={{ borderTop: `1px solid ${line}`, paddingTop: 10, fontSize: 9, color: sub, lineHeight: 1.6 }}>
        <p style={{ margin: 0 }}>{reports[0]?.disclaimer}</p>
        <p style={{ margin: '6px 0 0' }}>
          계산: {chart.engine.library} {chart.engine.libraryVersion} · 절기 {chart.engine.solarTermSource} · 음력{' '}
          {chart.engine.lunarSource} · 엔진 {chart.version}. 교차 검증: lunar-typescript 1.8 (1950~2030년 매월 15일 정오
          972개 지점 일치).
        </p>
        <p style={{ margin: '6px 0 0' }}>미래소년 AI 마케팅 연구소 · biz-saju-platform MVP</p>
      </section>
    </div>
  );
}
