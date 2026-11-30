import type { ChartFacts } from '@engine';
import { elHex, elClass } from './ui';

export function ChartPanel({ chart }: { chart: ChartFacts }) {
  const pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour];
  const elements = ['목', '화', '토', '금', '수'] as const;

  return (
    <section style={{ marginTop: 22 }}>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <h3>사주 원국</h3>
          <span className="micro">
            {chart.options.trueSolarTime ? `진태양시 ${chart.options.correctionMinutes}분 보정 · ` : '보정 없음 · '}
            {chart.options.dayBoundary === 'jasi' ? '야자시설' : '조자시설'}
          </span>
        </div>

        <div className="won-grid" style={{ marginTop: 16 }}>
          {pillars.map((p, i) =>
            p ? (
              <div className={`won-col ${p.label === '일주' ? 'current' : ''}`} key={p.label}>
                <span className="won-label">{p.label}</span>
                <div className="won-ganji">
                  <span className={`won-char ${elClass(p.stemElement)}`}>
                    {p.stemHanja}
                    <span className="hangul">{p.stem}</span>
                  </span>
                  <span className={`won-char ${elClass(p.branchElement)}`}>
                    {p.branchHanja}
                    <span className="hangul">{p.branch}</span>
                  </span>
                </div>
                <div className="won-rows">
                  <div>
                    <span>천간</span>
                    <span>{p.tenGod}</span>
                  </div>
                  <div>
                    <span>지지</span>
                    <span>
                      {p.branchTenGod}
                      {p.hiddenStems.length > 1 ? ` (${p.hiddenStems.map((h) => h.stem).join('')})` : ''}
                    </span>
                  </div>
                  <div>
                    <span>12운성</span>
                    <span>{p.twelveStage}</span>
                  </div>
                  <div>
                    <span>납음</span>
                    <span>{p.naYin}</span>
                  </div>
                  {p.isVoid && (
                    <div>
                      <span>공망</span>
                      <span>해당</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="won-col" key={`empty-${i}`} style={{ opacity: 0.45 }}>
                <span className="won-label">시주</span>
                <div className="won-ganji" style={{ padding: '18px 0' }}>
                  <span className="micro">시간 모름</span>
                </div>
                <div className="won-rows">
                  <div>
                    <span>시주 제외</span>
                    <span>6자</span>
                  </div>
                </div>
              </div>
            ),
          )}
        </div>

        <div className="notes" style={{ marginTop: 16 }}>
          <span className="tag tag-gold">일간 {chart.dayMaster.stem}({chart.dayMaster.element})</span>
          <span className="tag">{chart.strength.label}</span>
          <span className="tag">용신 후보 {chart.yongsin.element}</span>
          <span className="tag">희신 후보 {chart.yongsin.helper}</span>
          {chart.voidBranches.length > 0 && <span className="tag">공망 {chart.voidBranches.join('')}</span>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 14, marginTop: 14 }} className="two-col">
        <div className="card">
          <h3 style={{ fontSize: 18, marginBottom: 4 }}>오행 분포</h3>
          <p className="micro" style={{ marginBottom: 16 }}>
            천간 1자, 지지 1자를 지장간 비중으로 나눈 값
          </p>
          <div className="el-bars">
            {elements.map((e) => (
              <div className="el-bar-row" key={e}>
                <span className={elClass(e)}>
                  {e}
                </span>
                <div className="el-bar">
                  <i style={{ width: `${Math.min(100, chart.elements.percent[e] * 2.2)}%`, background: elHex(e) }} />
                </div>
                <span className="pct">{chart.elements.percent[e]}%</span>
              </div>
            ))}
          </div>
          <div className="notes" style={{ marginTop: 14 }}>
            <span className="tag">최다 {chart.elements.dominant}</span>
            {chart.elements.excess.map((e) => (
              <span className="tag tag-warn" key={e}>
                {e} 과다
              </span>
            ))}
            {chart.elements.deficient.map((e) => (
              <span className="tag" key={e}>
                {e} 부족
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 18, marginBottom: 4 }}>십신 구조</h3>
          <p className="micro" style={{ marginBottom: 16 }}>
            일간을 기준으로 본 기운의 역할 (천간 + 지지 본기)
          </p>
          <div className="god-grid">
            {(['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'] as const).map((g) => (
              <div className={`god-chip ${chart.tenGodCount[g] === 0 ? 'zero' : ''}`} key={g}>
                <b>{chart.tenGodCount[g]}</b>
                <span>{g}</span>
              </div>
            ))}
          </div>
          <p className="micro" style={{ marginTop: 14, lineHeight: 1.6 }}>
            비겁·인성이 많으면 내 힘으로 미는 구조, 식상·재성·관성이 많으면 밖으로 쓰는 구조입니다.
          </p>
        </div>
      </div>

      {chart.daeun && (
        <div className="card" style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: 18 }}>대운 흐름</h3>
            <span className="micro">
              {chart.daeun.forward ? '순행' : '역행'} · 대운수 {chart.daeun.startAge} · {chart.daeun.startYears}년{' '}
              {chart.daeun.startMonths}개월 {chart.daeun.startDays}일
            </span>
          </div>
          <div className="daeun-scroll" style={{ marginTop: 16 }}>
            {chart.daeun.list.map((d) => (
              <div className={`daeun-item ${d.index === chart.daeun?.current.index ? 'on' : ''}`} key={d.index}>
                <div className="pill">
                  <span className={elClass(d.element)}>{d.pillar}</span>
                </div>
                <div className="age">
                  {d.startAge}세 · {d.startYear}
                </div>
                <div className="god">{d.stemTenGod}</div>
              </div>
            ))}
          </div>
          <p className="micro" style={{ marginTop: 10 }}>
            현재 대운: {chart.daeun.current.pillar}({chart.daeun.current.stemTenGod}) · {chart.daeun.current.startAge}세~
            {chart.daeun.current.startAge + 9}세
          </p>
        </div>
      )}

      {chart.warnings.length > 0 && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3 style={{ fontSize: 18, marginBottom: 14 }}>계산 알림</h3>
          <div className="warn-list">
            {chart.warnings.map((w) => (
              <div className={`warn-item ${w.level}`} key={w.code}>
                <span>{w.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="advanced" style={{ marginTop: 14 }}>
        <summary>계산 근거 · 적용값 전체 보기</summary>
        <table className="facts-table" style={{ marginTop: 6 }}>
          <tbody>
            <tr>
              <th>입력</th>
              <td>
                {chart.input.calendar === 'lunar' ? '음력' : '양력'} {chart.input.birthDate}{' '}
                {chart.input.timeUnknown ? '(시간 모름)' : chart.input.birthTime} · {chart.options.city}
              </td>
            </tr>
            <tr>
              <th>양력 환산</th>
              <td>
                {chart.solarDate} · 음력 {chart.lunarDate}
              </td>
            </tr>
            <tr>
              <th>진태양시 적용 시각</th>
              <td>
                {chart.options.adjustedTime || '미적용'} (보정 {chart.options.correctionMinutes}분
                {chart.options.equationOfTime ? `, 균시차 ${chart.options.equationMinutes}분 포함` : ', 균시차 미적용'})
              </td>
            </tr>
            <tr>
              <th>절기 위치</th>
              <td>
                {chart.prevTerm.name} {chart.prevTerm.at} 이후 {chart.prevTerm.daysAfter}일 · 다음 {chart.nextTerm.name}{' '}
                {chart.nextTerm.at}까지 {chart.nextTerm.daysBefore}일
              </td>
            </tr>
            <tr>
              <th>사주 연·월</th>
              <td>
                {chart.sajuYear}년 · {chart.sajuMonthTerm}월(절기 기준)
              </td>
            </tr>
            <tr>
              <th>세운 / 월운</th>
              <td>
                {chart.seyun.year} {chart.seyun.pillar}({chart.seyun.stemTenGod}) ·{' '}
                {chart.wolun.slice(0, 6).map((w) => `${w.pillar}`).join(' / ')}
              </td>
            </tr>
            <tr>
              <th>엔진</th>
              <td>
                {chart.engine.library} {chart.engine.libraryVersion} · engine {chart.version}
              </td>
            </tr>
            <tr>
              <th>데이터 출처</th>
              <td>
                {chart.engine.solarTermSource} / {chart.engine.lunarSource}
              </td>
            </tr>
            <tr>
              <th>근거 토큰</th>
              <td>{chart.evidenceIndex.length}개 (해석 문장은 이 안에서만 인용)</td>
            </tr>
          </tbody>
        </table>
      </details>
    </section>
  );
}
