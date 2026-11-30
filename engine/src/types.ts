/**
 * 미래소년 비즈니스 사주 — 계산 결과(ChartFacts) 타입 정의
 *
 * 이 파일은 "계산"과 "해석"의 경계에 있다. engine/은 LLM을 호출하지 않고,
 * 모든 값은 결정론적으로 계산된다. 해석 문장은 반드시 ChartFacts에 존재하는
 * 값만 evidence로 인용한다(engine/src/interpret.ts의 검증기 참고).
 */

export type Element = '목' | '화' | '토' | '금' | '수';
export type Stem = '갑' | '을' | '병' | '정' | '무' | '기' | '경' | '신' | '임' | '계';
export type Branch = '자' | '축' | '인' | '묘' | '진' | '사' | '오' | '미' | '신' | '유' | '술' | '해';
export type YinYang = '양' | '음';
export type TenGod =
  | '비견'
  | '겁재'
  | '식신'
  | '상관'
  | '편재'
  | '정재'
  | '편관'
  | '정관'
  | '편인'
  | '정인';

/** 자시(23:00~23:59) 일주 경계 관법 */
export type DayBoundary = 'jasi' | 'midnight' | 'splitJasi';

/** 입력: 사주 계산에 필요한 최소 정보 (개인정보 최소 수집 원칙) */
export interface BirthInput {
  /** 상호 또는 이름 (선택) */
  name?: string;
  /** 생년월일. 양력/음력 구분은 calendar 필드 */
  birthDate: string; // YYYY-MM-DD
  /** 출생 시각 HH:mm (선택). timeUnknown=true면 무시 */
  birthTime?: string;
  timeUnknown: boolean;
  calendar: 'solar' | 'lunar';
  /** 음력 윤달 여부 */
  isLeapMonth: boolean;
  gender: 'male' | 'female' | 'unknown';
  /** 출생지 이름 (표시용) */
  birthCity?: string;
  /** 출생지 경도(동경). 미지정 시 서울 126.978 */
  longitude?: number;
}

export interface ChartOptions {
  /** 진태양시 보정 사용 */
  trueSolarTime: boolean;
  /** 균시차 보정 (기본 미적용 — 전통 방식) */
  equationOfTime: boolean;
  /** 자시 일주 경계 */
  dayBoundary: DayBoundary;
}

export interface HiddenStem {
  stem: Stem;
  tenGod: TenGod;
  /** 정기 0.7 / 중기 0.2 / 여기 0.1 비중 */
  weight: number;
}

export interface PillarFacts {
  label: '년주' | '월주' | '일주' | '시주';
  stem: Stem;
  branch: Branch;
  stemHanja: string;
  branchHanja: string;
  ganji: string;
  ganjiHanja: string;
  stemElement: Element;
  branchElement: Element;
  stemYinYang: YinYang;
  branchYinYang: YinYang;
  /** 천간의 십신. 일간이면 '일간' */
  tenGod: TenGod | '일간';
  /** 지지 정기(本氣)의 십신 */
  branchTenGod: TenGod;
  hiddenStems: HiddenStem[];
  /** 12운성 */
  twelveStage: string;
  /** 납음 */
  naYin: string;
  /** 공망 여부 */
  isVoid: boolean;
}

export interface ElementDistribution {
  /** 글자 수 기준 (천간 + 지지 본기) */
  counts: Record<Element, number>;
  /** 지장간 비중 포함 가중치 (합계 = 글자 수) */
  weighted: Record<Element, number>;
  /** 가중치 백분율 (합계 100, 소수 1자리) */
  percent: Record<Element, number>;
  dominant: Element;
  /** 20% 기준선 대비 30% 이상 */
  excess: Element[];
  /** 20% 기준선 대비 12% 이하 */
  deficient: Element[];
}

export interface StrengthFacts {
  label: '신강' | '신약' | '중화';
  /** 0~1. 지원(비겁+인성) 비중 */
  score: number;
  /** 지원 세력 (비겁+인성 가중치 + 득령·득지 보정) */
  support: number;
  /** 소모 세력 (식상+재성+관성 가중치) */
  drain: number;
  notes: EvidenceLine[];
}

export interface YongSinFacts {
  /** 용신 후보 오행 */
  element: Element;
  /** 희신 후보 오행 */
  helper: Element;
  method: string;
  notes: EvidenceLine[];
}

export interface DaeunItem {
  index: number;
  pillar: string;
  pillarHanja: string;
  stem: Stem;
  branch: Branch;
  stemTenGod: TenGod;
  element: Element;
  /** 시작 나이 (세는나이 아님, 만 나이 기준 연 단위) */
  startAge: number;
  startYear: number;
  endYear: number;
}

export interface DaeunFacts {
  forward: boolean;
  /** 대운수 (첫 대운 시작 나이) */
  startAge: number;
  startYears: number;
  startMonths: number;
  startDays: number;
  list: DaeunItem[];
  /** 현재(오늘) 대운 */
  current: DaeunItem;
}

export interface SeyunFacts {
  year: number;
  pillar: string;
  pillarHanja: string;
  stem: Stem;
  branch: Branch;
  stemTenGod: TenGod;
  element: Element;
  /** 일간과 세운 천간의 관계 */
  relation: string;
}

export interface WolunItem {
  /** YYYY-MM */
  month: string;
  /** 절기 기준 월 (1=인월 … 12=축월) */
  termMonth: number;
  pillar: string;
  pillarHanja: string;
  stem: Stem;
  branch: Branch;
  stemTenGod: TenGod;
  element: Element;
}

export interface EvidenceLine {
  text: string;
  evidence: string[];
}

export interface WarningItem {
  code: string;
  level: 'info' | 'warn';
  message: string;
}

export interface ChartFacts {
  version: string;
  engine: {
    library: string;
    libraryVersion: string;
    solarTermSource: string;
    lunarSource: string;
  };
  input: BirthInput;
  options: ChartOptions & {
    /** 적용된 경도 */
    longitude: number;
    /** 표시용 도시명 */
    city: string;
    /** 보정된 진태양시 (HH:mm) 또는 null */
    adjustedTime: string | false;
    /** 보정 분 (음수 = 앞당김) */
    correctionMinutes: number;
    /** 균시차 분 */
    equationMinutes: number;
  };
  /** 양력 환산 생년월일시 (보정 전 벽시계) */
  solarDate: string;
  /** 음력 표기 */
  lunarDate: string;
  /** 진태양시 기준 날짜·시간 (일주·시주 판정) */
  adjustedDateTime: string;
  /** 절기 기준 사주 연도 */
  sajuYear: number;
  /** 절기 기준 월 (1=인월 … 12=축월) */
  sajuMonthTerm: number;
  /** 출생 직전 절기 */
  prevTerm: { name: string; at: string; daysAfter: number };
  /** 출생 직후 절기 */
  nextTerm: { name: string; at: string; daysBefore: number };
  pillars: {
    year: PillarFacts;
    month: PillarFacts;
    day: PillarFacts;
    hour: PillarFacts | null;
  };
  dayMaster: {
    stem: Stem;
    stemHanja: string;
    element: Element;
    yinYang: YinYang;
  };
  elements: ElementDistribution;
  tenGodCount: Record<TenGod, number>;
  strength: StrengthFacts;
  yongsin: YongSinFacts;
  daeun: DaeunFacts | null;
  seyun: SeyunFacts;
  wolun: WolunItem[];
  voidBranches: Branch[];
  warnings: WarningItem[];
  /** 해석 문장이 인용할 수 있는 근거 토큰의 전체 목록 */
  evidenceIndex: string[];
}
