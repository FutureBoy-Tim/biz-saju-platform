/**
 * 엔진 상수 테이블.
 *
 * 출처
 * - 천간·지지·오행·십신 규칙: 전통 명리학 표준(오행 상생상극, 오자둔법·오호둔법).
 * - 절기·음력·진태양시: manseryeok 2.0 (KASI 정본 음력 1391–2100, 정밀 절입표 1800–2300).
 * - 납음(納音), 12운성, 建除十二神, 황도/흑도: 만세력 통용 표.
 *   황도일 규칙은 除·危·定·執·成·開를 황도, 建·滿·平·破·收·閉를 흑도로 보는 통용설을 따른다.
 */

import type { Branch, Element, Stem, TenGod, YinYang } from './types';

export const STEMS: Stem[] = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
export const STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES: Branch[] = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
export const BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const ELEMENTS: Element[] = ['목', '화', '토', '금', '수'];

export const ELEMENT_HANJA: Record<Element, string> = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
export const ELEMENT_COLOR: Record<Element, string> = {
  목: '#5FA37E',
  화: '#D9695A',
  토: '#C2A063',
  금: '#A9B2BC',
  수: '#5B8CAD',
};

export const STEM_ELEMENT: Record<Stem, Element> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
};
export const BRANCH_ELEMENT: Record<Branch, Element> = {
  자: '수', 축: '토', 인: '목', 묘: '목', 진: '토', 사: '화', 오: '화', 미: '토', 신: '금', 유: '금', 술: '토', 해: '수',
};

/** 오행 상생: A가 생하는 오행 */
export const GENERATES: Record<Element, Element> = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
/** 오행 상극: A가 극하는 오행 */
export const CONTROLS: Record<Element, Element> = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };
/** 나를 생하는 오행 */
export const GENERATED_BY: Record<Element, Element> = { 화: '목', 토: '화', 금: '토', 수: '금', 목: '수' };
/** 나를 극하는 오행 */
export const CONTROLLED_BY: Record<Element, Element> = { 토: '목', 수: '토', 화: '수', 금: '화', 목: '금' };

export const STEM_YINYANG: Record<Stem, YinYang> = {
  갑: '양', 을: '음', 병: '양', 정: '음', 무: '양', 기: '음', 경: '양', 신: '음', 임: '양', 계: '음',
};
export const BRANCH_YINYANG: Record<Branch, YinYang> = {
  자: '양', 축: '음', 인: '양', 묘: '음', 진: '양', 사: '음', 오: '양', 미: '음', 신: '양', 유: '음', 술: '양', 해: '음',
};

/** 지장간 — 정기(0.7) · 중기(0.2) · 여기(0.1) */
export const HIDDEN_STEMS: Record<Branch, { stem: Stem; weight: number }[]> = {
  자: [{ stem: '계', weight: 1 }],
  축: [{ stem: '기', weight: 0.7 }, { stem: '계', weight: 0.2 }, { stem: '신', weight: 0.1 }],
  인: [{ stem: '갑', weight: 0.7 }, { stem: '병', weight: 0.2 }, { stem: '무', weight: 0.1 }],
  묘: [{ stem: '을', weight: 1 }],
  진: [{ stem: '무', weight: 0.7 }, { stem: '을', weight: 0.2 }, { stem: '계', weight: 0.1 }],
  사: [{ stem: '병', weight: 0.7 }, { stem: '경', weight: 0.2 }, { stem: '무', weight: 0.1 }],
  오: [{ stem: '정', weight: 0.7 }, { stem: '기', weight: 0.3 }],
  미: [{ stem: '기', weight: 0.7 }, { stem: '정', weight: 0.2 }, { stem: '을', weight: 0.1 }],
  신: [{ stem: '경', weight: 0.7 }, { stem: '임', weight: 0.2 }, { stem: '무', weight: 0.1 }],
  유: [{ stem: '신', weight: 1 }],
  술: [{ stem: '무', weight: 0.7 }, { stem: '신', weight: 0.2 }, { stem: '정', weight: 0.1 }],
  해: [{ stem: '임', weight: 0.7 }, { stem: '갑', weight: 0.3 }],
};

/** 12운성: 천간별 장생(長生) 지지 */
export const TWELVE_STAGE_START: Record<Stem, Branch> = {
  갑: '해', 을: '오', 병: '인', 정: '유', 무: '인', 기: '유', 경: '사', 신: '자', 임: '신', 계: '묘',
};
export const TWELVE_STAGES = ['장생', '목욕', '관대', '임관', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];

/** 납음(納音) — 60갑자 2개 단위 */
export const NAYIN = [
  '해중금', '노중화', '대림목', '노방토', '검봉금', '산두화', '간하수', '성두토', '백랍금', '양류목',
  '천중수', '옥상토', '벽력화', '송백목', '장류수', '사중금', '산하화', '평지목', '벽상토', '금박금',
  '복등화', '천하수', '대역토', '차전금', '상자목', '대계수', '사중토', '천상화', '석류목', '대해수',
];

/** 천간합 (갑기합토 …) */
export const STEM_COMBINE: [Stem, Stem, Element][] = [
  ['갑', '기', '토'], ['을', '경', '금'], ['병', '신', '수'], ['정', '임', '목'], ['무', '계', '화'],
];
/** 천간충 */
export const STEM_CLASH: [Stem, Stem][] = [
  ['갑', '경'], ['을', '신'], ['병', '임'], ['정', '계'],
];

/** 지지 육합 */
export const BRANCH_COMBINE: [Branch, Branch, Element][] = [
  ['자', '축', '토'], ['인', '해', '목'], ['묘', '술', '화'], ['진', '유', '금'], ['사', '신', '수'], ['오', '미', '토'],
];
/** 지지 삼합 */
export const BRANCH_TRIPLE: { branches: [Branch, Branch, Branch]; element: Element; name: string }[] = [
  { branches: ['신', '자', '진'], element: '수', name: '신자진 수국' },
  { branches: ['해', '묘', '미'], element: '목', name: '해묘미 목국' },
  { branches: ['인', '오', '술'], element: '화', name: '인오술 화국' },
  { branches: ['사', '유', '축'], element: '금', name: '사유축 금국' },
];
/** 지지 충 */
export const BRANCH_CLASH: [Branch, Branch][] = [
  ['자', '오'], ['축', '미'], ['인', '신'], ['묘', '유'], ['진', '술'], ['사', '해'],
];
/** 지지 형 */
export const BRANCH_PUNISH: [Branch, Branch][] = [
  ['인', '사'], ['사', '신'], ['인', '신'], ['축', '술'], ['술', '미'], ['축', '미'], ['자', '묘'],
  ['진', '진'], ['오', '오'], ['유', '유'], ['해', '해'],
];
/** 지지 파 */
export const BRANCH_BREAK: [Branch, Branch][] = [
  ['자', '유'], ['묘', '오'], ['진', '축'], ['사', '신'], ['인', '해'], ['술', '미'],
];
/** 지지 해 */
export const BRANCH_HARM: [Branch, Branch][] = [
  ['자', '미'], ['축', '오'], ['인', '사'], ['묘', '진'], ['신', '해'], ['유', '술'],
];

/** 建除十二神 */
export const TWELVE_OFFICERS = ['건', '제', '만', '평', '정', '집', '파', '위', '성', '수', '개', '폐'] as const;
/** 황도(吉)로 보는 12신 */
export const AUSPICIOUS_OFFICERS = ['제', '정', '집', '성', '개', '위'];
/** 흑도(凶)로 보는 12신 */
export const INAUSPICIOUS_OFFICERS = ['건', '만', '평', '파', '수', '폐'];

/** 업종 정의 — 사용자가 고르는 8개 업종 */
export interface IndustryProfile {
  key: string;
  label: string;
  short: string;
  elements: [Element, Element];
  /** 업종이 요구하는 조직 성향 */
  traits: string[];
  /** 브랜드 네이밍 접미 후보 */
  nameSuffixes: string[];
  /** 이 업종의 결정 포인트 */
  decisionPoints: string[];
}

export const INDUSTRIES: IndustryProfile[] = [
  {
    key: 'it_ai',
    label: 'IT·AI·디지털 서비스',
    short: 'IT·AI',
    elements: ['금', '수'],
    traits: ['정확성', '확장성', '반복 개선'],
    nameSuffixes: ['랩', '데이터', '웍스', '시스템'],
    decisionPoints: ['제품 출시 시점', '핵심 인력 영입', '투자·수익 구조'],
  },
  {
    key: 'marketing',
    label: '마케팅·광고·콘텐츠',
    short: '마케팅',
    elements: ['화', '목'],
    traits: ['확산력', '표현력', '속도'],
    nameSuffixes: ['스튜디오', '하우스', '미디어', '크리에이티브'],
    decisionPoints: ['캠페인 집행 시점', '채널 선택', '크리에이터 협업'],
  },
  {
    key: 'food',
    label: '요식·매장·프랜차이즈',
    short: '요식·매장',
    elements: ['토', '화'],
    traits: ['현장 운영', '재현성', '단골 관리'],
    nameSuffixes: ['상', '식탁', '부엌', '키친'],
    decisionPoints: ['개업·이전 시점', '메뉴 구조', '점포 확장'],
  },
  {
    key: 'beauty',
    label: '뷰티·헬스·웰니스',
    short: '뷰티·헬스',
    elements: ['목', '수'],
    traits: ['관계 관리', '회복·성장', '섬세함'],
    nameSuffixes: ['살롱', '클리닉', '케어', '스튜디오'],
    decisionPoints: ['공간·장비 투자', '가격 정책', '재방문 설계'],
  },
  {
    key: 'commerce',
    label: '유통·커머스·리테일',
    short: '유통·커머스',
    elements: ['수', '금'],
    traits: ['회전율', '재고 판단', '가격 협상'],
    nameSuffixes: ['마켓', '셀렉트', '스토어', '커머스'],
    decisionPoints: ['상품 소싱', '재고·현금 흐름', '판매 채널'],
  },
  {
    key: 'consulting',
    label: '전문직·컨설팅·B2B',
    short: '전문직·컨설팅',
    elements: ['수', '금'],
    traits: ['분석력', '신뢰', '계약 관리'],
    nameSuffixes: ['파트너스', '컨설팅', '어드바이저리', '랩'],
    decisionPoints: ['수임 구조', '파트너십', '계약 조건'],
  },
  {
    key: 'education',
    label: '교육·강의·코칭',
    short: '교육·강의',
    elements: ['목', '화'],
    traits: ['설명력', '성장 설계', '커뮤니티'],
    nameSuffixes: ['아카데미', '클래스', '스쿨', '랩'],
    decisionPoints: ['커리큘럼', '가격·패키지', '수강생 모집 시점'],
  },
  {
    key: 'manufacturing',
    label: '제조·시공·건설',
    short: '제조·건설',
    elements: ['토', '금'],
    traits: ['공정 관리', '품질', '납기'],
    nameSuffixes: ['테크', '팩토리', '웍스', '산업'],
    decisionPoints: ['설비 투자', '납기·재고', '거래처 계약'],
  },
];

export function industryByKey(key: string | undefined): IndustryProfile {
  return INDUSTRIES.find((i) => i.key === key) ?? INDUSTRIES[0];
}

/** 오행별 브랜드 팔레트 */
export const ELEMENT_PALETTE: Record<Element, { base: string; mid: string; light: string; tone: string[]; material: string }> = {
  목: {
    base: '#2F6B4F', mid: '#6FA07E', light: '#D9E8DE',
    tone: ['성장', '개척', '유연', '자연스러움'],
    material: '결이 살아 있는 종이·우드 톤, 식물 소재',
  },
  화: {
    base: '#B33A2B', mid: '#E0714F', light: '#F7DCD2',
    tone: ['확산', '열정', '표현', '속도감'],
    material: '따뜻한 조명, 광택 있는 표면, 강한 대비',
  },
  토: {
    base: '#8C6A35', mid: '#C4A46A', light: '#F0E4CE',
    tone: ['안정', '신뢰', '축적', '든든함'],
    material: '무광 세라믹, 직조 패브릭, 두꺼운 인쇄',
  },
  금: {
    base: '#5D666E', mid: '#98A2AA', light: '#E4E7EA',
    tone: ['정교', '결단', '규율', '간결함'],
    material: '메탈 헤어라인, 얇은 선, 정밀한 그리드',
  },
  수: {
    base: '#1F3F55', mid: '#4A7189', light: '#D3E0E8',
    tone: ['지혜', '유통', '관계', '깊이'],
    material: '딥 네이비 그라데이션, 유리 질감, 유동적 곡선',
  },
};

/** 오행별 네이밍 어근 (브랜드 이름 후보 생성용) */
export const ELEMENT_NAME_ROOTS: Record<Element, string[]> = {
  // 각 어근의 첫소리(음령오행)가 해당 오행과 일치하도록 골랐다.
  목: ['그루', '가온', '키움', '고른', '겨람'],
  화: ['다움', '누리', '도담', '라온', '두레'],
  토: ['이든', '여백', '온기', '해봄', '흙결'],
  금: ['새봄', '정갈', '자람', '소담', '청록'],
  수: ['물결', '바른', '보람', '미루', '푸른'],
};

/** 오행별로 피해야 할 표현 (브랜드 문구) */
export const ELEMENT_AVOID_PHRASES: Record<Element, string[]> = {
  목: ['압도적', '독점', '최강'],
  화: ['식어가는', '한물간', '마지막'],
  토: ['급하게', '임시', '대충'],
  금: ['무조건', '가장 싼', '반값'],
  수: ['막연한', '어딘가', '그럭저럭'],
};

/** 업종별 대표 고민 (무료 진단 입력 보조) */
export const GOAL_OPTIONS = [
  '매출 구조를 바꾸고 싶다',
  '사람(동업·채용)을 정리하고 싶다',
  '신규 채널·시장을 열고 싶다',
  '브랜드를 새로 세우고 싶다',
  '지금 하는 일을 계속할지 판단하고 싶다',
];

/** 오행 음령(초성) 매핑 — 한글 이름 첫소리의 오행 */
export const INITIAL_SOUND_ELEMENT: Record<string, Element> = {
  ㄱ: '목', ㄲ: '목', ㅋ: '목',
  ㄴ: '화', ㄷ: '화', ㄸ: '화', ㄹ: '화', ㅌ: '화',
  ㅇ: '토', ㅎ: '토',
  ㅅ: '금', ㅆ: '금', ㅈ: '금', ㅉ: '금', ㅊ: '금',
  ㅁ: '수', ㅂ: '수', ㅃ: '수', ㅍ: '수',
};
export const CHOSEONG = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

/** 길일 행사 종류 */
export interface EventProfile {
  key: string;
  label: string;
  /** 선호하는 12신 */
  prefer: string[];
  /** 피하는 12신 */
  avoid: string[];
  note: string;
}

export const EVENT_TYPES: EventProfile[] = [
  {
    key: 'open',
    label: '개업·매장 오픈',
    prefer: ['성', '개', '정', '만', '건'],
    avoid: ['파', '폐', '위', '수'],
    note: '첫 손님을 맞는 날은 建除 중 成·開 계열이 통용됩니다.',
  },
  {
    key: 'contract',
    label: '계약·MOU·투자 유치',
    prefer: ['정', '성', '집', '개'],
    avoid: ['파', '폐', '위'],
    note: '문서로 마무리하는 일은 定·成 계열이 통용됩니다.',
  },
  {
    key: 'launch',
    label: '제품·서비스 론칭',
    prefer: ['개', '성', '만', '정'],
    avoid: ['파', '폐', '평'],
    note: '알리는 일은 開·成 계열이 통용됩니다.',
  },
  {
    key: 'campaign',
    label: '광고·캠페인 집행',
    prefer: ['개', '만', '성'],
    avoid: ['폐', '파', '수'],
    note: '확산을 노리는 집행은 開·滿 계열이 통용됩니다.',
  },
  {
    key: 'move',
    label: '이전·확장·공간 세팅',
    prefer: ['건', '만', '성', '정'],
    avoid: ['파', '폐', '위'],
    note: '터를 잡는 일은 建·滿 계열이 통용됩니다.',
  },
];

export function eventByKey(key: string | undefined): EventProfile {
  return EVENT_TYPES.find((e) => e.key === key) ?? EVENT_TYPES[0];
}

export const TEN_GODS: TenGod[] = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];

/** 십신 → 비즈니스 기능 */
export const TEN_GOD_BUSINESS: Record<TenGod, { role: string; strength: string; risk: string }> = {
  비견: { role: '공동 창업·파트너십', strength: '동료와 힘을 합치는 추진력', risk: '역할·지분이 흐려지면 마찰' },
  겁재: { role: '영업 경쟁·점유 확대', strength: '경쟁 상황에서 물러서지 않는 힘', risk: '비용·인력이 새는 구조' },
  식신: { role: '제품·서비스 품질', strength: '꾸준히 만들어 내는 생산성', risk: '속도보다 완성도에 머무름' },
  상관: { role: '마케팅·기획·개선', strength: '기존 방식을 개선하는 표현력', risk: '관계·조직 규칙과 부딪히기 쉬움' },
  편재: { role: '시장 개척·영업', strength: '기회를 빠르게 잡는 감각', risk: '손익 계산 없이 벌이는 확장' },
  정재: { role: '재무·가격·수익 구조', strength: '현금 흐름을 지키는 안정감', risk: '검증된 것만 고집해 기회를 놓침' },
  편관: { role: '위기 관리·구조 개편', strength: '결단이 필요한 순간의 추진력', risk: '압박이 커지면 사람이 떠남' },
  정관: { role: '조직·계약·컴플라이언스', strength: '규칙과 신뢰를 쌓는 힘', risk: '절차가 길어져 속도를 잃음' },
  편인: { role: '연구·기획·차별화', strength: '남들이 안 보는 각도를 찾는 힘', risk: '실행 없이 구상만 쌓임' },
  정인: { role: '학습·자문·브랜드 자산', strength: '배운 것을 구조로 만드는 힘', risk: '준비만 하다 시장 진입이 늦음' },
};

/** 오행별 기본 성향 (일간 해석) */
export const ELEMENT_DAY_MASTER: Record<Element, { image: string; traits: string[]; decision: string }> = {
  목: {
    image: '자라나는 나무',
    traits: ['방향을 세우고 밀고 나가는 힘', '사람을 키우는 능력', '새로운 판을 여는 기획력'],
    decision: '속도보다 방향이 맞는지 먼저 확인하는 편이 낫습니다.',
  },
  화: {
    image: '번지는 불',
    traits: ['사람을 움직이는 표현력', '분위기를 바꾸는 추진력', '빠른 실행'],
    decision: '확산에 앞서 한 번 식히는 절차를 넣는 편이 낫습니다.',
  },
  토: {
    image: '쌓이는 흙',
    traits: ['끝까지 지고 가는 지구력', '현장을 아는 운영 감각', '신뢰를 쌓는 힘'],
    decision: '버티는 힘이 강점이니, 접을 때를 숫자로 정해 두는 편이 낫습니다.',
  },
  금: {
    image: '벼려진 쇠',
    traits: ['기준을 세우는 정교함', '결단력', '품질을 지키는 힘'],
    decision: '기준이 명확할수록 강하니, 판단 기준을 문서로 남기는 편이 낫습니다.',
  },
  수: {
    image: '깊이 흐르는 물',
    traits: ['정보를 모아 판단하는 힘', '관계를 잇는 능력', '유연한 적응'],
    decision: '선택지를 넓게 두는 대신, 결정 기한을 먼저 정하는 편이 낫습니다.',
  },
};
