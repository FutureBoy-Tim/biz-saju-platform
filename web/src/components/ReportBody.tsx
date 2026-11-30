import type { ProductReport } from '@engine';
import { EvidenceList } from './ui';

export function ReportBody({
  report,
  unlocked,
  showEvidence,
  onUnlock,
}: {
  report: ProductReport;
  unlocked: boolean;
  showEvidence: boolean;
  onUnlock: () => void;
}) {
  if (!unlocked) {
    const preview = report.sections.flatMap((s) => s.sentences).slice(0, 3);
    const count = report.sections.reduce((a, s) => a + s.sentences.length, 0);
    return (
      <div className="locked-wrap">
        <div className="locked-preview" aria-hidden>
          {preview.map((s, i) => (
            <p key={i}>{s.text}</p>
          ))}
        </div>
        <span className="locked-scrim" aria-hidden />
        <div className="lock-panel">
          <span className="lock-seal">封</span>
          <p className="lock-line">
            {report.sections.length}개 섹션 · {count}개 문장 · 근거 태그 {count}세트
          </p>
          <button className="btn btn-primary" onClick={onUnlock}>
            전체 리포트 미리보기
          </button>
          <span className="unlock-note">체험판 — 결제 없이 열립니다</span>
        </div>
      </div>
    );
  }

  return (
    <div className="report-body rise">
      {report.sections.map((sec, si) => (
        <div className="section-block" key={sec.id}>
          <div className="section-block-head">
            <span className="no">{String(si + 1).padStart(2, '0')}</span>
            <h5>{sec.title}</h5>
          </div>
          {sec.sentences.map((s, i) => (
            <div className="sentence" key={`${sec.id}-${i}`}>
              <p>{s.text}</p>
              {showEvidence && <EvidenceList items={s.evidence} />}
            </div>
          ))}
          {sec.note && <p className="section-note">{sec.note}</p>}
        </div>
      ))}
    </div>
  );
}
