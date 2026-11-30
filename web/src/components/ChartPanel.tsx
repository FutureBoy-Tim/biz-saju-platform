import type { CSSProperties } from 'react';
import type { ChartFacts, TenGod } from '@engine';
import { ElementBadge, ELEMENTS, SectionHead, elClass, elHex } from './ui';
import { ElementGauge, ElementRadar } from './charts';

export function ChartPanel({ chart }: { chart: ChartFacts }) {
  const pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour];
  const dm = chart.dayMaster;

  return (
    <section className="block" id="won">
      <SectionHead
        index="01"
        title="사주 원국"
        sub={`${chart.options.trueSolarTime ? `진태양시 ${chart.options.correctionMinutes}분 보정` : '보정 없음'} · ${
          chart.options.dayBoundary === 'jasi' ? '야자시설' : '조자시설'
        } · ${chart.options.city}`}
        right={
          <span className="micro">
            {chart.solarDate} · {chart.lunarDate}
          </span>
        }
      />

      <div className="card won-card">
        <div className="won-grid">
          {pillars.map((p, i) =>
            p ? (
              <div className={`won-col ${p.label === '일주' ? 'master' : ''}`} key={p.label} style={{ '--p-el': elHex(p.stemElement) } as CSSProperties}>
                <span className="won-label">
                  {p.label}
                  {p.label === '일주' && <span className="master-tag">본원</span>}
                </span>
                <div className="won-ganji">
                  <span className={`won-char ${elClass(p.stemElement)}`}>
                    <span className="badge-yy">{p.stemYinYang}</span>
                    {p.stemHanja}
                    <span className="hangul">{p.stem}</span>
                  </span>
                  <span className={`won-char ${elClass(p.branchElement)}`}>
                    <span className="badge-yy">{p.branchYinYang}</span>
                    {p.branchHanja}
                    <span className="hangul">{p.branch}</span>
                  </span>
                </div>
                <div className="notes" style={{ justifyContent: 'center', marginBottom: 9 }}>
                  <ElementBadge element={p.stemElement} subtle />
                  <ElementBadge element={p.branchElement} subtle />
                </div>
                <div className="won-rows">
                  <div>
                    <span className="k">천간</span>
                    <span className={`v ${p.tenGod === '일간' ? 'gold' : ''}`}>{p.tenGod}</span>
                  </div>
                  <div>
                    <span className="k">지지</span>
                    <span className="v">{p.branchTenGod}</span>
                  </div>
                  <div>
                    <span className="k">지장간</span>
                    <span className="v">{p.hiddenStems.map((h) => h.stem).join('·')}</span>
                  </div>
                  <div>
                    <span className="k">12운성</span>
                    <span className="v">{p.twelveStage}</span>
                  </div>
                  <div>
                    <span className="k">납음</span>
                    <span className="v">{p.naYin}</span>
                  </div>
                  <div>
                    <span className="k">공망</span>
                    <span className={`v ${p.isVoid ? 'gold' : ''}`}>{p.isVoid ? '해당' : '—'}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="won-col empty" key={`empty-${i}`}>
                <span className="won-label">시주</span>
                <div className="won-ganji" style={{ padding: '10px 0', opacity: 0.5 }}>
                  <span className="won-char" style={{ fontSize: 18 }}>
                    ?
                  </span>
                </div>
                <div className="won-rows" style={{ borderTop: 0, paddingTop: 0 }}>
                  <div>
                    <span className="k">시간 모름</span>
                    <span className="v">6자 계산</span>
                  </div>
                  <div>
                    <span className="k">공망</span>
                    <span className="v">—</span>
                  </div>
                </div>
              </div>
            ),
          )}
        </div>

        <div className="won-foot">
          <div className="won-dm">
            <span className="seal">{dm.stemHanja}</span>
            <div>
              <span className="micro">일간 · 본원</span>
              <strong>
                {dm.stem}({dm.element}) · {dm.yinYang}
              </strong>
            </div>
          </div>
          <div className="won-facts">
            <div>
              <span>신강·신약</span>
              <b>{chart.strength.label}</b>
            </div>
            <div>
              <span>용신 후보</span>
              <b className="gold">{chart.yongsin.element}</b>
            </div>
            <div>
              <span>희신 후보</span>
              <b className="gold">{chart.yongsin.helper}</b>
            </div>
            <div>
              <span>세운</span>
              <b>
                {chart.seyun.pillar} · {chart.seyun.stemTenGod}
              </b>
            </div>
            {chart.voidBranches.length > 0 && (
              <div>
                <span>공망</span>
                <b>{chart.voidBranches.join('·')}</b>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="two-col" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 12, marginTop: 12 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>오행 밸런스</h3>
              <p className="micro">지장간 비중까지 반영한 오각형 분포</p>
            </div>
            <span className="tag tag-gold">최다 {chart.elements.dominant}</span>
          </div>
          <ElementRadar
            percent={chart.elements.percent}
            yongsin={chart.yongsin.element}
            helper={chart.yongsin.helper}
            deficient={chart.elements.deficient}
            excess={chart.elements.excess}
          />
          <div className="notes" style={{ marginTop: 14, justifyContent: 'center' }}>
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
            {chart.elements.excess.length === 0 && chart.elements.deficient.length === 0 && (
              <span className="tag">과다·부족 없음</span>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>오행 정밀 비율</h3>
              <p className="micro">천간 1자, 지지 지장간을 비중으로 나눈 값</p>
            </div>
          </div>
          <ElementGauge
            percent={chart.elements.percent}
            yongsin={chart.yongsin.element}
            helper={chart.yongsin.helper}
            deficient={chart.elements.deficient}
            excess={chart.elements.excess}
          />

          <div className="strength-block">
            <div className="sb-head">
              <span className="micro">일간 강약</span>
              <b>
                {chart.strength.label} · 지원 {Math.round(chart.strength.score * 100)}%
              </b>
            </div>
            <div className="sb-track">
              <i style={{ width: `${Math.round(chart.strength.score * 100)}%` }} />
            </div>
            <div className="sb-legend">
              <span>지원 — 비겁 · 인성</span>
              <span>소모 — 식상 · 재성 · 관성</span>
            </div>
            <p className="micro">{chart.yongsin.method}</p>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head">
          <div>
            <h3 style={{ fontSize: 18 }}>십신 구조</h3>
            <p className="micro">일간을 기준으로 본 기운의 역할 (천간 + 지지 본기)</p>
          </div>
        </div>
        <div className="god-groups">
          {GOD_GROUPS.map((g) => (
            <div className="god-group" key={g.label}>
              <span className="god-group-label">
                {g.label}
                <br />
                <span style={{ color: 'var(--text-4)' }}>{g.meaning}</span>
              </span>
              <div className="god-group-items">
                {g.gods.map((god) => {
                  const count = chart.tenGodCount[god];
                  const max = Math.max(1, ...Object.values(chart.tenGodCount));
                  const fill = (count / max) * 100;
                  return (
                    <div
                      className={`god-item ${count === 0 ? 'zero' : ''}`}
                      key={god}
                      style={{ background: `linear-gradient(90deg, rgba(198,166,103,0.13) ${fill}%, rgba(255,255,255,0.018) ${fill}%)` }}
                    >
                      <span>{god}</span>
                      <b>{count}</b>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="micro" style={{ marginTop: 16 }}>
          비겁·인성이 많으면 내 힘으로 미는 구조, 식상·재성·관성이 많으면 밖으로 쓰는 구조입니다.
        </p>
      </div>

      {chart.daeun && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>대운 흐름</h3>
              <p className="micro">
                {chart.daeun.forward ? '순행' : '역행'} · 대운수 {chart.daeun.startAge} · {chart.daeun.startYears}년{' '}
                {chart.daeun.startMonths}개월 {chart.daeun.startDays}일
              </p>
            </div>
            <span className="tag tag-gold">
              현재 {chart.daeun.current.pillar} · {chart.daeun.current.stemTenGod}
            </span>
          </div>
          <div className="daeun-scroll">
            {chart.daeun.list.map((d) => (
              <div className={`daeun-item ${d.index === chart.daeun?.current.index ? 'on' : ''}`} key={d.index}>
                <div className={`pill ${elClass(d.element)}`}>{d.pillar}</div>
                <div className="age">
                  {d.startAge}세 · {d.startYear}
                </div>
                <div className="god">{d.stemTenGod}</div>
              </div>
            ))}
          </div>
          <p className="micro" style={{ marginTop: 10 }}>
            현재 대운은 {chart.daeun.current.startAge}세부터 {chart.daeun.current.startAge + 9}세까지입니다. 대운은 10년 단위
            흐름이며, 해마다의 판단은 세운과 함께 봅니다.
          </p>
        </div>
      )}

      {chart.warnings.length > 0 && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="card-head">
            <div>
              <h3 style={{ fontSize: 18 }}>계산 알림</h3>
              <p className="micro">원국을 읽기 전에 확인해야 할 조건입니다</p>
            </div>
          </div>
          <div className="warn-list">
            {chart.warnings.map((w) => (
              <div className={`warn-item ${w.level}`} key={w.code}>
                {w.message}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 12 }}>
        <details className="advanced" style={{ margin: 0, border: 0, padding: 0, background: 'transparent' }}>
          <summary style={{ padding: '2px 0 12px' }}>계산 근거 · 적용값 전체 보기</summary>
          <table className="facts-table">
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
                  {chart.wolun.map((w) => w.pillar).join(' / ')}
                </td>
              </tr>
              <tr>
                <th>강약·용신</th>
                <td>
                  {chart.strength.label} (지원 {Math.round(chart.strength.score * 100)}%) · {chart.yongsin.method}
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
      </div>

      <div className="notes" style={{ marginTop: 12 }}>
        {ELEMENTS.map((e) => (
          <span className="tag tag-quiet" key={e} style={{ color: elHex(e), borderColor: 'transparent' }}>
            ● {e}
          </span>
        ))}
        <span className="micro">오행 색은 화면과 인쇄에서 같은 값을 씁니다.</span>
      </div>
    </section>
  );
}

const GOD_GROUPS: { label: string; meaning: string; gods: TenGod[] }[] = [
  { label: '비겁', meaning: '나', gods: ['비견', '겁재'] },
  { label: '식상', meaning: '산출', gods: ['식신', '상관'] },
  { label: '재성', meaning: '수익', gods: ['편재', '정재'] },
  { label: '관성', meaning: '질서', gods: ['편관', '정관'] },
  { label: '인성', meaning: '자산', gods: ['편인', '정인'] },
];
