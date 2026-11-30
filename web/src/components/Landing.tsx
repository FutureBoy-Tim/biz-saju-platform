import type { ChartFacts } from '@engine';
import { elClass } from './ui';

const FEATURES = [
  {
    num: '01',
    title: '대표 사주 · 업종 궁합',
    body: '업종의 오행 성격과 원국의 용신·부족 오행을 대조해, 어디에 힘을 실을지 정리합니다.',
    tags: ['8개 업종', '적합도 점수', '사업모델 메모'],
  },
  {
    num: '02',
    title: '동업자 · 핵심 인재 궁합',
    body: '두 사람의 일간·일지 관계와 십신 구조로 역할 배분, 마찰 지점, 계약 유의점을 뽑습니다.',
    tags: ['2인 비교', '역할 4분면', '대화법'],
  },
  {
    num: '03',
    title: '개업 · 계약 · 론칭 길일',
    body: '절기 월건 기준 12신, 황도일, 손없는 날, 대표 일간과의 합·충을 함께 봅니다.',
    tags: ['90일 후보', '12신', '월별 흐름'],
  },
  {
    num: '04',
    title: '브랜드 톤 · 컬러 · 네이밍',
    body: '용신·희신 오행에서 출발해 팔레트 3안과 상호 후보 10개, 피할 표현까지 만듭니다.',
    tags: ['HEX 팔레트', '음령오행', '적용 예시'],
  },
  {
    num: '05',
    title: '무료 3줄 미니 진단',
    body: '가입 없이 강점 하나, 병목 하나, 이번 달 행동 하나. 근거 태그까지 같이 보여 줍니다.',
    tags: ['즉시 결과', '근거 표시'],
  },
  {
    num: '06',
    title: '계산 근거 공개',
    body: '진태양시 보정값, 절기 위치, 야자시 옵션, 엔진·데이터 출처를 리포트에 그대로 적습니다.',
    tags: ['보정 -32분', '절기 경계 경고'],
  },
];

export function Landing({ sample, onStart }: { sample: ChartFacts | null; onStart: () => void }) {
  return (
    <main>
      <section className="hero">
        <div>
          <span className="eyebrow">Futureboy Business Saju</span>
          <h1 className="hero-title">
            사업하는 사람의 판단을
            <br />
            돕는 <em>사주</em>
          </h1>
          <p className="hero-sub">
            업종, 사람, 시기, 브랜드. 결정은 대표가 하되 근거는 남아야 합니다. 만세력 계산은 결정론
            엔진이 하고, 해석 문장에는 어떤 기둥·십신·대운에서 나왔는지 표시합니다.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary" onClick={onStart}>
              무료 3줄 진단 시작
            </button>
            <a className="btn btn-ghost" href="#features">
              리포트 구성 보기
            </a>
          </div>
          <div className="capabilities">
            <span className="chip">KASI 절기·음력 데이터</span>
            <span className="chip">진태양시 보정</span>
            <span className="chip">문장마다 근거 태그</span>
            <span className="chip">교차 검증 972개 지점</span>
          </div>
        </div>

        <PreviewCard sample={sample} />
      </section>

      <div className="trust">
        <div>
          <strong>계산과 해석의 분리</strong>
          <span>engine/은 LLM도 네트워크도 쓰지 않습니다. 같은 생년월일시는 언제나 같은 원국을 냅니다.</span>
        </div>
        <div>
          <strong>근거 없는 문장은 버립니다</strong>
          <span>기둥·십신·대운·오행 수치로 환산되지 않는 문장은 검증 단계에서 걸러집니다.</span>
        </div>
        <div>
          <strong>만세력 정확도</strong>
          <span>KASI 정본 데이터와 두 개의 독립 구현으로 1950~2030년 지점을 대조했습니다.</span>
        </div>
      </div>

      <section id="features">
        <div className="section-title">
          <h2>무엇을 정리해 주는가</h2>
          <span className="micro">5개 상품 · 무료 진단 1개</span>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <article className="feature" key={f.num}>
              <span className="feature-num">{f.num}</span>
              <h4>{f.title}</h4>
              <p>{f.body}</p>
              <div className="feature-tags">
                {f.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 56 }}>
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ maxWidth: '62ch' }}>
            <span className="eyebrow">MVP 체험판</span>
            <h3 style={{ margin: '10px 0 8px' }}>결제 없이 전체 리포트를 열어 볼 수 있습니다</h3>
            <p className="small">
              지금은 체험판이라 잠금을 직접 해제해 전체 내용을 봅니다. 인쇄·PDF 저장도 그대로
              동작합니다. 가격과 결제는 대표님 확정 후 연결합니다.
            </p>
          </div>
          <button className="btn btn-primary" onClick={onStart}>
            3줄 진단부터
          </button>
        </div>
      </section>
    </main>
  );
}

function PreviewCard({ sample }: { sample: ChartFacts | null }) {
  if (!sample) {
    return (
      <div className="preview-card">
        <span className="eyebrow">원국 예시</span>
        <p className="small" style={{ marginTop: 12 }}>
          엔진을 불러오는 중입니다.
        </p>
      </div>
    );
  }
  const pillars = [sample.pillars.year, sample.pillars.month, sample.pillars.day, sample.pillars.hour].filter(
    Boolean,
  ) as NonNullable<ChartFacts['pillars']['hour']>[];

  return (
    <div className="preview-card rise">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="eyebrow">원국 예시</span>
        <span className="micro">1973-03-21 10:20 · 서울</span>
      </div>
      <div className="preview-row">
        {pillars.map((p) => (
          <div className="preview-pillar" key={p.label}>
            <span className="label">{p.label}</span>
            <span className={`hanja ${elClass(p.stemElement)}`}>{p.stemHanja}</span>
            <span className={`hanja ${elClass(p.branchElement)}`}>{p.branchHanja}</span>
          </div>
        ))}
      </div>
      <div className="won-rows" style={{ borderTop: '1px solid rgba(255,255,255,.07)', paddingTop: 12 }}>
        <div>
          <span>일간</span>
          <span>
            {sample.dayMaster.stem}({sample.dayMaster.element}) · {sample.strength.label}
          </span>
        </div>
        <div>
          <span>용신 후보</span>
          <span>
            {sample.yongsin.element}({sample.yongsin.helper} 보조)
          </span>
        </div>
        <div>
          <span>올해 세운</span>
          <span>
            {sample.seyun.pillar} · {sample.seyun.stemTenGod}
          </span>
        </div>
      </div>
      <p className="micro" style={{ marginTop: 12 }}>
        진태양시 {sample.options.correctionMinutes}분 보정 · {sample.engine.library} {sample.engine.libraryVersion}
      </p>
    </div>
  );
}
