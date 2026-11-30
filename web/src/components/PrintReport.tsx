import { useMemo } from 'react';
import {
  buildBizReport,
  buildBrandReport,
  buildLuckyReport,
  buildPeopleReport,
  freeDiagnosis,
  INDUSTRY_OPTIONS,
  type BrandPayload,
  type ChartFacts,
  type ProductReport,
} from '@engine';
import { ELEMENT_COLORS, ELEMENTS } from './ui';
import type { FormState } from '../types';

const ink = '#1b2430';
const gold = '#8a6d2f';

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
  const ganji = [chart.pillars.year.ganji, chart.pillars.month.ganji, chart.pillars.day.ganji, chart.pillars.hour?.ganji]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="print-root">
      {/* 표지 */}
      <section className="print-cover">
        <div className="print-seal">命</div>
        <div className="print-kicker">Futureboy Business Saju · Report</div>
        <h1 className="print-title">
          {name}의
          <br />
          비즈니스 사주 리포트
        </h1>
        <p className="print-sub">
          {industry?.label} · {chart.input.calendar === 'lunar' ? '음력' : '양력'} {chart.solarDate}{' '}
          {chart.input.timeUnknown ? '(시간 모름)' : chart.input.birthTime} · {chart.options.city}
        </p>
        <div className="print-cover-meta">
          <span>사주 {ganji}</span>
          <span>일간 {chart.dayMaster.stem}({chart.dayMaster.element}) · {chart.strength.label}</span>
          <span>용신 후보 {chart.yongsin.element} · 희신 {chart.yongsin.helper}</span>
          <span>출력 {new Date().toLocaleDateString('ko-KR')}</span>
        </div>

        <div className="print-pillars">
          {pillars.map((p) =>
            p ? (
              <div key={p.label} className={`print-pillar ${p.label === '일주' ? 'master' : ''}`}>
                <div className="pp-label">
                  {p.label}
                  {p.label === '일주' ? ' · 본원' : ''}
                </div>
                <div className="pp-char" style={{ color: p.label === '일주' ? ink : undefined }}>
                  {p.stemHanja}
                </div>
                <div className="pp-char">{p.branchHanja}</div>
                <div className="pp-hangul">
                  {p.stem} · {p.branch}
                </div>
                <div className="pp-meta">
                  {p.stemElement}
                  {p.stemYinYang} · {p.branchElement}
                  {p.branchYinYang}
                  <br />
                  {p.tenGod} · {p.twelveStage}
                  <br />
                  {p.naYin}
                </div>
              </div>
            ) : (
              <div key="none" className="print-pillar" style={{ borderStyle: 'dashed' }}>
                <div className="pp-label">시주</div>
                <div className="pp-char" style={{ color: '#b9b9b9' }}>
                  ?
                </div>
                <div className="pp-hangul">시간 모름</div>
                <div className="pp-meta">6자 계산</div>
              </div>
            ),
          )}
        </div>

        <div className="print-elements">
          {ELEMENTS.map((e) => (
            <div className="print-el" key={e} style={{ borderTopColor: ELEMENT_COLORS[e] }}>
              <b>
                {e} {chart.elements.percent[e]}%
              </b>
              {chart.yongsin.element === e ? '용신 후보' : chart.yongsin.helper === e ? '희신 후보' : ' '}
              {chart.elements.excess.includes(e) ? ' · 과다' : ''}
              {chart.elements.deficient.includes(e) ? ' · 부족' : ''}
            </div>
          ))}
        </div>

        <div className="print-guide-note">
          <div>
            <b>근거 표기</b>
            <span>모든 문장 아래에 그 문장이 인용한 계산값(기둥·십신·대운·오행)을 적었습니다.</span>
          </div>
          <div>
            <b>점수의 의미</b>
            <span>적합도·궁합 점수는 적성 판정이 아니라, 어디에 힘을 실을지 정하는 참고값입니다.</span>
          </div>
          <div>
            <b>결정</b>
            <span>최종 판단과 그 결과는 대표에게 있습니다. 이 리포트는 판단에 필요한 근거를 정리한 자료입니다.</span>
          </div>
        </div>

        <div className="print-cover-foot">{reports[0]?.disclaimer}</div>

        <div className="print-summary">
          {freeDiagnosis(chart).map((l, i) => (
            <div key={i} style={{ marginBottom: '2mm' }}>
              <p style={{ margin: 0 }}>
                {i + 1}. {l.text}
              </p>
              <div className="print-ev">
                <b>근거</b>
                {l.evidence.join(' / ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {reports.map((r, ri) => (
        <section className="print-page" key={r.code}>
          <div className="print-section">
            <h2>
              <span className="pn">{String(ri + 2).padStart(2, '0')}</span>
              {r.title}
              {r.grade ? ` — ${r.grade}` : ''}
            </h2>
            <p className="lead-line">{r.subtitle}</p>

            {r.code === 'brand' && <PrintPalettes guide={(r.payload as BrandPayload).guide} />}

            {r.sections.map((sec, si) => (
              <div className="print-sec" key={sec.id}>
                <h3>
                  {si + 1}. {sec.title}
                </h3>
                {sec.sentences.map((s, i) => (
                  <div key={i}>
                    <p>{s.text}</p>
                    <div className="print-ev">
                      <b>근거</b>
                      {s.evidence.join(' / ')}
                    </div>
                  </div>
                ))}
                {sec.note && <p className="print-note">{sec.note}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="print-footer">
        <p style={{ margin: 0 }}>{reports[0]?.disclaimer}</p>
        <p style={{ margin: '2mm 0 0' }}>
          계산: {chart.engine.library} {chart.engine.libraryVersion} · 절기 {chart.engine.solarTermSource} · 음력{' '}
          {chart.engine.lunarSource} · 엔진 {chart.version}. 교차 검증: lunar-typescript 1.8 (1950~2030년 매월 15일 정오
          972개 지점 일치).
        </p>
        <p style={{ margin: '2mm 0 0', color: gold }}>미래소년 AI 마케팅 연구소 · biz-saju-platform MVP</p>
      </section>
    </div>
  );
}

function PrintPalettes({ guide }: { guide: BrandPayload['guide'] }) {
  return (
    <div className="print-palettes">
      {guide.palettes.map((p) => (
        <div className="print-palette" key={p.name}>
          <div className="pp-name">{p.name}</div>
          <div className="pp-swatches">
            {p.colors.map((c) => (
              <div className="pp-swatch" key={c.role}>
                <span className="pp-color" style={{ background: c.hex }} />
                <span className="pp-role">{c.role}</span>
                <span className="pp-hex">{c.hex}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
