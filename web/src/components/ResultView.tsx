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

  return (
    <main className="rise">
      <div className="result-head">
        <div>
          <span className="eyebrow">Diagnosis</span>
          <h1 style={{ marginTop: 8 }}>{name}의 비즈니스 사주</h1>
          <div className="result-meta">
            <span className="tag tag-gold">{industry?.label ?? '업종'}</span>
            <span className="tag">
              {chart.input.calendar === 'lunar' ? '음력' : '양력'} {chart.input.birthDate}
            </span>
            <span className="tag">{chart.input.timeUnknown ? '시간 모름' : chart.input.birthTime}</span>
            <span className="tag">{chart.options.city}</span>
            <span className="tag">
              {chart.pillars.year.ganji} {chart.pillars.month.ganji} {chart.pillars.day.ganji}
              {chart.pillars.hour ? ` ${chart.pillars.hour.ganji}` : ''}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-sm" onClick={onPrint}>
            인쇄 / PDF
          </button>
          <button className="btn btn-sm btn-ghost" onClick={onRestart}>
            다시 진단
          </button>
        </div>
      </div>

      <section className="free-card">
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
        <p className="micro" style={{ marginTop: 12 }}>
          아래 원국과 리포트 4종은 같은 계산에서 나옵니다. 모든 문장 옆의 파란 태그가 그 문장의 계산 근거입니다.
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
