import { freeDiagnosis, INDUSTRY_OPTIONS, type ChartFacts } from '@engine';
import { ChartPanel } from './ChartPanel';
import { ProductTabs } from './ProductTabs';
import { EvidenceList } from './ui';
import type { FormState } from '../types';

export function ResultView({
  chart,
  form,
  partner,
  partnerName,
  onPartner,
  onRestart,
  onPrint,
}: {
  chart: ChartFacts;
  form: FormState;
  partner: ChartFacts | null;
  partnerName: string;
  onPartner: (c: ChartFacts | null, name: string) => void;
  onRestart: () => void;
  onPrint: () => void;
}) {
  const lines = freeDiagnosis(chart);
  const industry = INDUSTRY_OPTIONS.find((i) => i.key === form.industry);
  const name = chart.input.name?.trim() || '대표';
  const ganji = [chart.pillars.year.ganji, chart.pillars.month.ganji, chart.pillars.day.ganji, chart.pillars.hour?.ganji]
    .filter(Boolean)
    .join(' ');

  return (
    <main className="rise">
      <nav className="topnav" aria-label="리포트 목차">
        <a href="#diagnosis">진단</a>
        <a href="#won">원국</a>
        <a href="#products">업종 · 궁합</a>
        <a href="#products">길일</a>
        <a href="#products">브랜드</a>
        <span className="spacer" />
        <a href="#products" className="nav-cta">
          리포트 {lines.length}줄 →
        </a>
      </nav>

      <div className="report-head" id="report-top">
        <div>
          <span className="eyebrow">Business Saju Report</span>
          <h1>{name}의 비즈니스 사주</h1>
          <div className="meta-line">
            <span>{industry?.label ?? '업종'}</span>
            <span className="sep" />
            <span>
              {chart.input.calendar === 'lunar' ? '음력' : '양력'} {chart.solarDate}
            </span>
            <span className="sep" />
            <span>{chart.input.timeUnknown ? '시간 모름 · 6자' : chart.input.birthTime}</span>
            <span className="sep" />
            <span>{chart.options.city}</span>
            <span className="sep" />
            <span className="mono">{ganji}</span>
          </div>
        </div>
        <div className="report-head-right">
          <div className="badge-live" style={{ borderColor: 'var(--hair-gold-soft)', color: 'var(--gold-2)' }}>
            <i style={{ background: 'var(--gold)' }} /> 체험판 · 전체 열람
          </div>
          <div className="head-actions">
            <button className="btn btn-sm" onClick={onPrint}>
              인쇄 · PDF
            </button>
            <button className="btn btn-sm btn-ghost" onClick={onRestart}>
              다시 진단
            </button>
          </div>
        </div>
      </div>

      <section className="free-card" id="diagnosis">
        <span className="eyebrow">무료 3줄 진단</span>
        {lines.map((l, i) => (
          <div className="diagnosis-line" key={i}>
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <p>{l.text}</p>
              <EvidenceList items={l.evidence} />
            </div>
          </div>
        ))}
        <p className="micro" style={{ marginTop: 14 }}>
          아래 원국과 리포트 4종은 같은 계산에서 나옵니다. 문장 옆의 태그가 그 문장의 계산 근거입니다.
        </p>
      </section>

      <ChartPanel chart={chart} />

      <ProductTabs
        chart={chart}
        form={form}
        partner={partner}
        partnerName={partnerName}
        onPartner={onPartner}
        onPrint={onPrint}
      />
    </main>
  );
}
