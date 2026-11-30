/**
 * 사주 계산 — 결정론 엔진의 본체.
 *
 * 입력: 생년월일시(양/음력, 윤달, 시간 모름), 성별, 출생지 경도, 옵션
 * 출력: ChartFacts (원국·오행·십신·강약·용신 후보·대운·세운·월운·경고·근거 토큰)
 *
 * 계산 규칙(docs/02 §7.1)
 * - 연주: 입춘 절입 시각 기준
 * - 월주: 12절 절입 시각 기준
 * - 일주·시주: 진태양시 기준
 * - 진태양시: 경도 1도당 4분, 표준 자오선 135도, 서울 약 -32분, 균시차 기본 미적용
 * - 야자시/조자시: 옵션 (기본 야자시설 — 23시 이후는 다음날 일주)
 * - 표준시 변경·서머타임: 1908~1911·1954~1961 UTC+8:30, 1948~1960·1987~1988 서머타임
 *
 * 절기·음력·진태양시 원천: manseryeok 2.0 (MIT). KASI 정본 음력 1391–2100,
 * 정밀 절입표 1800–2300(분 단위). 라이브러리가 없거나 범위 밖이면 RangeError를 던진다.
 */

import {
  calculateFourPillars,
  equationOfTimeMinutes,
  getSolarTermsOfYear,
  lunarToSolar,
  solarToLunar,
} from 'manseryeok';
import {
  BRANCH_ELEMENT,
  BRANCHES,
  BRANCH_YINYANG,
  CONTROLS,
  CONTROLLED_BY,
  ELEMENTS,
  GENERATED_BY,
  GENERATES,
  HIDDEN_STEMS,
  STEM_ELEMENT,
  STEMS,
  STEM_YINYANG,
  TEN_GODS,
} from './constants';
import { branchIndex, naYin, stemIndex, stemRelations, tenGodOf, twelveStage } from './relations';
import { withJosa } from './korean';
import type {
  BirthInput,
  Branch,
  ChartFacts,
  ChartOptions,
  DaeunItem,
  Element,
  ElementDistribution,
  PillarFacts,
  Stem,
  StrengthFacts,
  TenGod,
  WolunItem,
  YongSinFacts,
} from './types';

export const ENGINE_VERSION = '1.0.0';
const LIB_NAME = 'manseryeok';
const LIB_VERSION = '2.0.0';

const DEFAULT_OPTIONS: ChartOptions = {
  trueSolarTime: true,
  equationOfTime: false,
  dayBoundary: 'jasi',
};

/* ------------------------------------------------------------------ */
/* 표준시·서머타임                                                      */
/* ------------------------------------------------------------------ */

/** 한국 표준시 변경 구간 (IANA tz database 기준, 날짜는 한국 날짜) */
const STD_OFFSET_RANGES: { from: number; to: number; offset: number; label: string }[] = [
  { from: 19080401, to: 19111231, offset: 510, label: '1908–1911년 UTC+8:30 표준시' },
  { from: 19540321, to: 19610809, offset: 510, label: '1954–1961년 UTC+8:30 표준시' },
];

/** 한국 서머타임 구간 (출처: IANA tz database Asia/Seoul) */
const DST_RANGES: { from: number; to: number; label: string }[] = [
  { from: 19480601, to: 19480912, label: '1948년 서머타임' },
  { from: 19490403, to: 19490910, label: '1949년 서머타임' },
  { from: 19500402, to: 19500909, label: '1950년 서머타임' },
  { from: 19510506, to: 19510908, label: '1951년 서머타임' },
  { from: 19550505, to: 19550908, label: '1955년 서머타임' },
  { from: 19560520, to: 19560929, label: '1956년 서머타임' },
  { from: 19570505, to: 19570921, label: '1957년 서머타임' },
  { from: 19580504, to: 19580920, label: '1958년 서머타임' },
  { from: 19590503, to: 19590919, label: '1959년 서머타임' },
  { from: 19600501, to: 19600910, label: '1960년 서머타임' },
  { from: 19870510, to: 19871011, label: '1987년 서머타임' },
  { from: 19880508, to: 19881009, label: '1988년 서머타임' },
];

function ymdKey(y: number, m: number, d: number): number {
  return y * 10000 + m * 100 + d;
}

function standardOffset(y: number, m: number, d: number): { offset: number; label: string | null } {
  const key = ymdKey(y, m, d);
  for (const r of STD_OFFSET_RANGES) {
    if (key >= r.from && key <= r.to) return { offset: r.offset, label: r.label };
  }
  return { offset: 540, label: null };
}

function dstInfo(y: number, m: number, d: number): { minutes: number; label: string | null } {
  const key = ymdKey(y, m, d);
  for (const r of DST_RANGES) {
    if (key >= r.from && key <= r.to) return { minutes: 60, label: r.label };
  }
  return { minutes: 0, label: null };
}

/* ------------------------------------------------------------------ */
/* 절기                                                                */
/* ------------------------------------------------------------------ */

interface TermEntry {
  index: number;
  name: string;
  hanja: string;
  instant: number;
}

const termCache = new Map<number, TermEntry[]>();

function termEntriesOfYear(year: number): TermEntry[] {
  const cached = termCache.get(year);
  if (cached) return cached;
  const list = getSolarTermsOfYear(year).map((t) => ({
    index: t.index,
    name: t.name,
    hanja: t.hanja,
    instant: t.date.getTime(),
  }));
  termCache.set(year, list);
  return list;
}

/** 연도 주변(-1~+1)의 절기를 시간순으로 모은다 */
function termsAround(instant: number): TermEntry[] {
  const y = new Date(instant).getUTCFullYear();
  const all = [...termEntriesOfYear(y - 1), ...termEntriesOfYear(y), ...termEntriesOfYear(y + 1)];
  return all.sort((a, b) => a.instant - b.instant);
}

function bracketTerm(instant: number): { prev: TermEntry; next: TermEntry } {
  const terms = termsAround(instant);
  let prev = terms[0];
  let next = terms[terms.length - 1];
  for (let i = 0; i < terms.length; i++) {
    if (terms[i].instant <= instant) {
      prev = terms[i];
      next = terms[i + 1] ?? terms[i];
    } else {
      break;
    }
  }
  return { prev, next };
}

/** 절기 기준 사주 연도 (입춘 이전이면 전년) */
export function sajuYearOf(instant: number): number {
  const y = new Date(instant).getUTCFullYear();
  const licun = termEntriesOfYear(y).find((t) => t.index === 2);
  if (!licun) return y;
  return instant >= licun.instant ? y : y - 1;
}

/** 절기 기준 월 (1=인월 … 12=축월) */
export function sajuMonthTermOf(instant: number): { termMonth: number; since: TermEntry } {
  const { prev } = bracketTerm(instant);
  const evenIndex = prev.index;
  const termMonth = evenIndex === 0 ? 12 : evenIndex / 2;
  return { termMonth, since: prev };
}

/** 사주 연도 + 월(1=인월) → 월주 간지 (오호둔법) */
export function monthPillarOf(sajuYear: number, termMonth: number): { stem: Stem; branch: Branch } {
  const yearStem = stemByCycle(sajuYear);
  const stemIdx = (stemIndex(yearStem) * 2 + termMonth + 1) % 10;
  // 인월(1)→인, 묘월(2)→묘 … 자월(11)→자, 축월(12)→축
  const branchIdx = (termMonth + 1) % 12;
  return { stem: STEMS[stemIdx], branch: BRANCHES[branchIdx] };
}

/** 사주 연도의 연간(年干) */
export function stemByCycle(sajuYear: number): Stem {
  return STEMS[(((sajuYear - 4) % 10) + 10) % 10];
}

/** 연주 간지 */
export function yearPillarOf(sajuYear: number): { stem: Stem; branch: Branch; ganji: string } {
  const idx = (((sajuYear - 4) % 60) + 60) % 60;
  return { stem: STEMS[idx % 10], branch: BRANCHES[idx % 12], ganji: `${STEMS[idx % 10]}${BRANCHES[idx % 12]}` };
}

/* ------------------------------------------------------------------ */
/* 입력 정규화                                                          */
/* ------------------------------------------------------------------ */

function parseDate(s: string): { y: number; m: number; d: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) throw new Error('생년월일을 YYYY-MM-DD 형식으로 입력해 주세요.');
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 1800 || y > 2300) throw new Error('1800년~2300년 사이만 계산할 수 있습니다.');
  if (mo < 1 || mo > 12 || d < 1 || d > 31) throw new Error('올바른 날짜를 입력해 주세요.');
  return { y, m: mo, d };
}

function parseTime(s: string | undefined): { h: number; mi: number } {
  if (!s) return { h: 12, mi: 0 };
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) throw new Error('출생 시각을 HH:MM 형식으로 입력해 주세요.');
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h < 0 || h > 23 || mi < 0 || mi > 59) throw new Error('올바른 시각을 입력해 주세요.');
  return { h, mi };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function fmtDate(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function fmtDateTime(y: number, m: number, d: number, h: number, mi: number): string {
  return `${fmtDate(y, m, d)} ${pad2(h)}:${pad2(mi)}`;
}

/* ------------------------------------------------------------------ */
/* 본 계산                                                              */
/* ------------------------------------------------------------------ */

export interface ComputeChartOptions extends Partial<ChartOptions> {
  /** 현재 시각 (테스트 고정용). 기본 Date.now() */
  now?: Date;
}

export function computeChart(input: BirthInput, opts: ComputeChartOptions = {}): ChartFacts {
  const options: ChartOptions = { ...DEFAULT_OPTIONS, ...opts };
  const warnings: ChartFacts['warnings'] = [];

  // 1) 날짜 정규화 — 음력은 양력으로 먼저 변환한다.
  const raw = parseDate(input.birthDate);
  let solar = { year: raw.y, month: raw.m, day: raw.d };
  if (input.calendar === 'lunar') {
    const conv = lunarToSolar(raw.y, raw.m, raw.d, input.isLeapMonth);
    solar = { year: conv.year, month: conv.month, day: conv.day };
  }
  const { h, mi } = input.timeUnknown ? { h: 12, mi: 0 } : parseTime(input.birthTime);

  const longitude = input.longitude ?? 126.978; // 서울
  const city = input.birthCity ?? '서울';

  // 2) 진태양시 보정
  const std = standardOffset(solar.year, solar.month, solar.day);
  const dst = dstInfo(solar.year, solar.month, solar.day);
  const wallMs = Date.UTC(solar.year, solar.month - 1, solar.day, h, mi);
  const eot = options.equationOfTime ? equationOfTimeMinutes(wallMs - std.offset * 60000) : 0;
  const correction = Math.round((longitude * 4 - std.offset - dst.minutes + eot) * 100) / 100;

  let adjustedTime: string | false = false;
  if (options.trueSolarTime) {
    const adj = new Date(wallMs + correction * 60000);
    adjustedTime = fmtDateTime(
      adj.getUTCFullYear(),
      adj.getUTCMonth() + 1,
      adj.getUTCDate(),
      adj.getUTCHours(),
      adj.getUTCMinutes(),
    );
    if (adj.getUTCDate() !== solar.day) {
      warnings.push({
        code: 'day-shift',
        level: 'info',
        message: '진태양시 보정으로 날짜가 하루 옮겨졌습니다. 일주는 보정된 날짜로 계산했습니다.',
      });
    }
  }
  const adjustedDateTime = options.trueSolarTime
    ? (adjustedTime as string)
    : fmtDateTime(solar.year, solar.month, solar.day, h, mi);

  // 3) 사주팔자 — 라이브러리에 같은 옵션을 넘겨 계산한다.
  const result = calculateFourPillars({
    year: solar.year,
    month: solar.month,
    day: solar.day,
    hour: h,
    minute: mi,
    trueSolarTime: options.trueSolarTime
      ? { longitude, applyEquationOfTime: options.equationOfTime, applyHistoricalDst: true }
      : undefined,
    dayBoundary: options.dayBoundary,
    gender: input.gender === 'unknown' ? undefined : input.gender,
  });

  const dayStem = result.day.heavenlyStem as Stem;
  const voidBranches = result.voidBranches as Branch[];

  const yearP = buildPillar('년주', result.year.heavenlyStem as Stem, result.year.earthlyBranch as Branch, dayStem, voidBranches);
  const monthP = buildPillar('월주', result.month.heavenlyStem as Stem, result.month.earthlyBranch as Branch, dayStem, voidBranches);
  const dayP = buildPillar('일주', dayStem, result.day.earthlyBranch as Branch, dayStem, voidBranches);
  const hourP = input.timeUnknown
    ? null
    : buildPillar('시주', result.hour.heavenlyStem as Stem, result.hour.earthlyBranch as Branch, dayStem, voidBranches);

  // 4) 오행 분포
  const elements = computeElements([yearP, monthP, dayP, ...(hourP ? [hourP] : [])]);

  // 5) 십신 집계
  const tenGodCount = countTenGods([yearP, monthP, dayP, ...(hourP ? [hourP] : [])]);

  // 6) 일간 강약
  const strength = computeStrength(dayStem, monthP, dayP, elements);

  // 7) 용신 후보
  const yongsin = computeYongSin(dayStem, monthP, elements, strength);

  // 8) 절기 위치
  const wallUtcMs = wallMs - (std.offset + dst.minutes) * 60000;
  const { prev, next } = bracketTerm(wallUtcMs);
  const prevTerm = {
    name: prev.name,
    at: formatKst(prev.instant),
    daysAfter: round1((wallUtcMs - prev.instant) / 86400000),
  };
  const nextTerm = {
    name: next.name,
    at: formatKst(next.instant),
    daysBefore: round1((next.instant - wallUtcMs) / 86400000),
  };
  const sajuYear = sajuYearOf(wallUtcMs);
  const { termMonth } = sajuMonthTermOf(wallUtcMs);

  // 9) 대운
  let daeun: ChartFacts['daeun'] = null;
  if (result.luckPillars && input.gender !== 'unknown') {
    const lp = result.luckPillars;
    const list: DaeunItem[] = lp.pillars.map((p, i) => {
      const stem = p.pillar.heavenlyStem as Stem;
      const branch = p.pillar.earthlyBranch as Branch;
      return {
        index: i,
        pillar: `${stem}${branch}`,
        pillarHanja: `${hanjaStem(stem)}${hanjaBranch(branch)}`,
        stem,
        branch,
        stemTenGod: tenGodOf(dayStem, stem),
        element: STEM_ELEMENT[stem],
        startAge: p.age,
        startYear: solar.year + p.age,
        endYear: solar.year + (lp.pillars[i + 1]?.age ?? p.age + 10) - 1,
      };
    });
    const now = opts.now ?? new Date();
    // 나이: 만 나이 (생일 미도래면 1년 차감)
    const nowYear = now.getUTCFullYear();
    let ageNow = nowYear - solar.year;
    if (now.getTime() < Date.UTC(nowYear, solar.month - 1, solar.day)) ageNow -= 1;
    const current = [...list].reverse().find((d) => d.startAge <= ageNow) ?? list[0];
    daeun = {
      forward: lp.forward,
      startAge: lp.startAge,
      startYears: lp.startYears,
      startMonths: lp.startMonths,
      startDays: lp.startDays,
      list,
      current,
    };
  } else if (input.gender === 'unknown') {
    warnings.push({
      code: 'gender-missing',
      level: 'info',
      message: '성별을 입력하지 않아 대운 방향을 계산하지 않았습니다. 대운 분석은 성별을 입력하면 열립니다.',
    });
  }

  // 10) 세운·월운
  const now = opts.now ?? new Date();
  const nowUtcMs = now.getTime();
  const seyunYear = sajuYearOf(nowUtcMs);
  const seyunP = yearPillarOf(seyunYear);
  const seyun = {
    year: seyunYear,
    pillar: seyunP.ganji,
    pillarHanja: `${hanjaStem(seyunP.stem)}${hanjaBranch(seyunP.branch)}`,
    stem: seyunP.stem,
    branch: seyunP.branch,
    stemTenGod: tenGodOf(dayStem, seyunP.stem),
    element: STEM_ELEMENT[seyunP.stem],
    relation: elementRelationLabel(dayStem, seyunP.stem),
  };

  const wolun = buildWolun(nowUtcMs, 6, dayStem);

  // 11) 경고
  const hoursToTerm = Math.min(prevTerm.daysAfter, nextTerm.daysBefore) * 24;
  if (hoursToTerm <= 6) {
    const nearName = prevTerm.daysAfter <= nextTerm.daysBefore ? prev.name : next.name;
    warnings.push({
      code: 'term-boundary',
      level: 'warn',
      message: `출생 시각이 절기(${nearName}) 절입 경계에서 6시간 이내입니다. 월주·연주가 자료에 따라 달라질 수 있어 계산 기준을 함께 표시합니다.`,
    });
  }
  if (input.timeUnknown) {
    warnings.push({
      code: 'time-unknown',
      level: 'info',
      message: '출생 시각을 모르는 경우 시주를 제외한 6자로 계산했습니다. 시주에 의존하는 해석은 제외했습니다.',
    });
  }
  if (dst.minutes > 0) {
    warnings.push({
      code: 'dst',
      level: 'info',
      message: `${dst.label} 기간 출생입니다. 입력한 벽시계 시각에서 서머타임 1시간을 빼고 계산했습니다.`,
    });
  }
  if (std.label) {
    warnings.push({
      code: 'std-time',
      level: 'info',
      message: `${std.label} 기간 출생입니다. 표준 자오선 차이를 반영해 계산했습니다.`,
    });
  }
  if (h === 23 && !input.timeUnknown) {
    warnings.push({
      code: 'jasi',
      level: 'info',
      message:
        options.dayBoundary === 'jasi'
          ? '자시(23시 이후) 출생으로 보고 다음날 일주를 적용했습니다(야자시설). 설정에서 조자시설로 바꿀 수 있습니다.'
          : '자시(23시 이후) 출생이지만 당일 일주를 유지했습니다(조자시설).',
    });
  }

  // 12) 근거 토큰
  const evidenceIndex = buildEvidenceIndex({
    yearP,
    monthP,
    dayP,
    hourP,
    dayStem,
    elements,
    strength,
    yongsin,
    tenGodCount,
    daeun,
    seyun,
    wolun,
    voidBranches,
    timeUnknown: input.timeUnknown,
  });

  const lunar = solarToLunar(solar.year, solar.month, solar.day);

  return {
    version: ENGINE_VERSION,
    engine: {
      library: LIB_NAME,
      libraryVersion: LIB_VERSION,
      solarTermSource: 'KASI 24절기 정밀 절입표 (manseryeok 내장, 1800–2300)',
      lunarSource: 'KASI 정본 음력 (manseryeok 내장, 1391–2100)',
    },
    input,
    options: {
      ...options,
      longitude,
      city,
      adjustedTime,
      correctionMinutes: correction,
      equationMinutes: Math.round(eot * 10) / 10,
    },
    solarDate: fmtDate(solar.year, solar.month, solar.day),
    lunarDate: `${lunar.year}년 ${lunar.isLeapMonth ? '윤' : ''}${lunar.month}월 ${lunar.day}일`,
    adjustedDateTime,
    sajuYear,
    sajuMonthTerm: termMonth,
    prevTerm,
    nextTerm,
    pillars: { year: yearP, month: monthP, day: dayP, hour: hourP },
    dayMaster: {
      stem: dayStem,
      stemHanja: hanjaStem(dayStem),
      element: STEM_ELEMENT[dayStem],
      yinYang: STEM_YINYANG[dayStem],
    },
    elements,
    tenGodCount,
    strength,
    yongsin,
    daeun,
    seyun,
    wolun,
    voidBranches,
    warnings,
    evidenceIndex,
  };
}

/* ------------------------------------------------------------------ */
/* 하위 계산                                                            */
/* ------------------------------------------------------------------ */

function hanjaStem(s: Stem): string {
  return ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'][stemIndex(s)];
}
function hanjaBranch(b: Branch): string {
  return ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'][branchIndex(b)];
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function formatKst(instant: number): string {
  const d = new Date(instant + 9 * 3600 * 1000);
  return fmtDateTime(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes());
}

function buildPillar(
  label: PillarFacts['label'],
  stem: Stem,
  branch: Branch,
  dayStem: Stem,
  voidBranches: Branch[],
): PillarFacts {
  return {
    label,
    stem,
    branch,
    stemHanja: hanjaStem(stem),
    branchHanja: hanjaBranch(branch),
    ganji: `${stem}${branch}`,
    ganjiHanja: `${hanjaStem(stem)}${hanjaBranch(branch)}`,
    stemElement: STEM_ELEMENT[stem],
    branchElement: BRANCH_ELEMENT[branch],
    stemYinYang: STEM_YINYANG[stem],
    branchYinYang: BRANCH_YINYANG[branch],
    tenGod: label === '일주' ? '일간' : tenGodOf(dayStem, stem),
    branchTenGod: tenGodOf(dayStem, HIDDEN_STEMS[branch][0].stem),
    hiddenStems: HIDDEN_STEMS[branch].map((h) => ({
      stem: h.stem,
      tenGod: tenGodOf(dayStem, h.stem),
      weight: h.weight,
    })),
    twelveStage: twelveStage(dayStem, branch),
    naYin: naYin(stem, branch),
    isVoid: voidBranches.includes(branch),
  };
}

function computeElements(pillars: PillarFacts[]): ElementDistribution {
  const counts = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 } as Record<Element, number>;
  const weighted = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 } as Record<Element, number>;
  for (const p of pillars) {
    counts[p.stemElement] += 1;
    counts[p.branchElement] += 1;
    weighted[p.stemElement] += 1;
    for (const h of p.hiddenStems) {
      weighted[STEM_ELEMENT[h.stem]] += h.weight;
    }
  }
  const total = Object.values(weighted).reduce((a, b) => a + b, 0) || 1;
  const percent = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 } as Record<Element, number>;
  for (const e of ELEMENTS) percent[e] = Math.round((weighted[e] / total) * 1000) / 10;

  const sorted = [...ELEMENTS].sort((a, b) => weighted[b] - weighted[a]);
  const excess = ELEMENTS.filter((e) => percent[e] >= 30);
  const deficient = ELEMENTS.filter((e) => percent[e] <= 12);
  return { counts, weighted, percent, dominant: sorted[0], excess, deficient };
}

function countTenGods(pillars: PillarFacts[]): Record<TenGod, number> {
  const out = {} as Record<TenGod, number>;
  for (const t of TEN_GODS) out[t] = 0;
  for (const p of pillars) {
    if (p.tenGod !== '일간') out[p.tenGod] += 1;
    out[p.branchTenGod] += 1;
  }
  return out;
}

function computeStrength(dayStem: Stem, monthP: PillarFacts, dayP: PillarFacts, el: ElementDistribution): StrengthFacts {
  const dayEl = STEM_ELEMENT[dayStem];
  const supportEls = [dayEl, GENERATED_BY[dayEl]];
  const drainEls = [GENERATES[dayEl], CONTROLS[dayEl], CONTROLLED_BY[dayEl]];
  let support = supportEls.reduce((a, e) => a + el.weighted[e], 0);
  let drain = drainEls.reduce((a, e) => a + el.weighted[e], 0);
  const notes: StrengthFacts['notes'] = [];

  const monthSupport = supportEls.includes(monthP.branchElement);
  const daySupport = supportEls.includes(dayP.branchElement);
  if (monthSupport) {
    support += 2;
    notes.push({ text: `월지 ${monthP.branch}(${monthP.branchElement})가 일간 ${dayStem}(${dayEl})을 도와 계절의 힘을 받았습니다(득령).`, evidence: [`월지 ${monthP.branch}(${monthP.branchElement})`, `일간 ${dayStem}(${dayEl})`] });
  } else {
    drain += 1;
    notes.push({ text: `월지 ${monthP.branch}(${monthP.branchElement})는 일간 ${dayStem}(${dayEl})을 소모하는 계절입니다.`, evidence: [`월지 ${monthP.branch}(${monthP.branchElement})`, `일간 ${dayStem}(${dayEl})`] });
  }
  if (daySupport) {
    support += 1.5;
    notes.push({ text: `일지 ${dayP.branch}(${dayP.branchElement})가 일간을 받쳐 줍니다(득지).`, evidence: [`일주 ${dayP.ganji}`, `일간 ${dayStem}(${dayEl})`] });
  }

  const score = support / (support + drain || 1);
  const label = score >= 0.55 ? '신강' : score <= 0.45 ? '신약' : '중화';
  notes.push({
    text: `지원 세력(비겁·인성) ${round1(support)} 대 소모 세력(식상·재성·관성) ${round1(drain)}로 ${label}으로 봅니다.`,
    evidence: [`일간 강약 ${label}`, `일간 ${dayStem}(${dayEl})`],
  });
  return { label, score: Math.round(score * 1000) / 1000, support: round1(support), drain: round1(drain), notes };
}

function computeYongSin(dayStem: Stem, monthP: PillarFacts, el: ElementDistribution, strength: StrengthFacts): YongSinFacts {
  const dayEl = STEM_ELEMENT[dayStem];
  const notes: YongSinFacts['notes'] = [];
  let element: Element;
  let helper: Element;
  let method: string;

  if (strength.label === '신강') {
    if (el.percent[CONTROLLED_BY[dayEl]] >= 8) {
      element = CONTROLLED_BY[dayEl];
      helper = CONTROLS[dayEl];
      method = '억부(신강) — 일간을 눌러 주는 관성과 재성을 씁니다';
    } else {
      element = GENERATES[dayEl];
      helper = CONTROLS[dayEl];
      method = '억부(신강·관성 약) — 에너지를 밖으로 쓰는 식상과 재성을 씁니다';
    }
  } else if (strength.label === '신약') {
    element = GENERATED_BY[dayEl];
    helper = dayEl;
    method = '억부(신약) — 일간을 생하는 인성과 비겁을 씁니다';
  } else {
    const sorted = [...ELEMENTS].sort((a, b) => el.percent[a] - el.percent[b]);
    element = sorted[0];
    helper = sorted[1];
    method = '중화 — 부족한 오행을 채우는 쪽을 씁니다';
  }

  // 조후 보정: 겨울생은 화, 여름생은 수
  const mb = monthP.branch;
  if (['해', '자', '축'].includes(mb) && element !== '화') {
    notes.push({
      text: `월지가 ${mb}로 겨울 계절입니다. 조후로는 화(火)의 온기가 보완재가 됩니다.`,
      evidence: [`월지 ${mb}(${BRANCH_ELEMENT[mb]})`, '조후 화(火) 필요'],
    });
  } else if (['사', '오', '미'].includes(mb) && element !== '수') {
    notes.push({
      text: `월지가 ${mb}로 여름 계절입니다. 조후로는 수(水)의 냉각이 보완재가 됩니다.`,
      evidence: [`월지 ${mb}(${BRANCH_ELEMENT[mb]})`, '조후 수(水) 필요'],
    });
  }

  notes.push({
    text: `${method}. 용신 후보는 ${element}, 희신 후보는 ${helper}입니다.`,
    evidence: [`용신 후보 ${element}`, `희신 후보 ${helper}`, `일간 강약 ${strength.label}`],
  });
  if (el.deficient.length) {
    notes.push({
      text: `오행 분포에서 ${withJosa(el.deficient.join('·'), '이/가')} 12% 이하로 얇습니다. 부족한 오행은 보완재로 함께 봅니다.`,
      evidence: el.deficient.map((e) => `오행 ${e} 부족`),
    });
  }
  return { element, helper, method, notes };
}

function buildWolun(nowUtcMs: number, count: number, dayStem: Stem): WolunItem[] {
  const terms = termsAround(nowUtcMs).filter((t) => t.index % 2 === 0); // 節만
  // 현재 진행 중인 절기 월부터 시작한다.
  let start = 0;
  for (let i = 0; i < terms.length; i++) {
    if (terms[i].instant <= nowUtcMs) start = i;
  }
  const out: WolunItem[] = [];
  for (const t of terms.slice(start)) {
    if (out.length >= count) break;
    const sajuYear = sajuYearOf(t.instant);
    const termMonth = t.index === 0 ? 12 : t.index / 2;
    const p = monthPillarOf(sajuYear, termMonth);
    const d = new Date(t.instant + 9 * 3600 * 1000);
    out.push({
      month: `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}`,
      termMonth,
      pillar: `${p.stem}${p.branch}`,
      pillarHanja: `${hanjaStem(p.stem)}${hanjaBranch(p.branch)}`,
      stem: p.stem,
      branch: p.branch,
      stemTenGod: tenGodOf(dayStem, p.stem),
      element: STEM_ELEMENT[p.stem],
    });
  }
  // 현재 월이 이미 절입 이후라 위 루프는 "이번 달부터" 6개월을 만든다.
  return out;
}

function elementRelationLabel(dayStem: Stem, other: Stem): string {
  const a = STEM_ELEMENT[dayStem];
  const b = STEM_ELEMENT[other];
  if (a === b) return `${a} 비화(같은 기운)`;
  if (GENERATES[a] === b) return `${a}→${b} 상생(내가 생함)`;
  if (GENERATES[b] === a) return `${b}→${a} 상생(나를 생함)`;
  if (CONTROLS[a] === b) return `${a}→${b} 상극(내가 극함)`;
  return `${b}→${a} 상극(나를 극함)`;
}

/* ------------------------------------------------------------------ */
/* 근거 토큰 색인                                                       */
/* ------------------------------------------------------------------ */

interface EvidenceSource {
  yearP: PillarFacts;
  monthP: PillarFacts;
  dayP: PillarFacts;
  hourP: PillarFacts | null;
  dayStem: Stem;
  elements: ElementDistribution;
  strength: StrengthFacts;
  yongsin: YongSinFacts;
  tenGodCount: Record<TenGod, number>;
  daeun: ChartFacts['daeun'];
  seyun: ChartFacts['seyun'];
  wolun: WolunItem[];
  voidBranches: Branch[];
  timeUnknown: boolean;
}

function buildEvidenceIndex(src: EvidenceSource): string[] {
  const out = new Set<string>();
  const addPillar = (p: PillarFacts) => {
    out.add(`${p.label} ${p.ganji}`);
    out.add(`${p.label} ${p.stem}(${p.stemElement})`);
    out.add(`${p.label} 지지 ${p.branch}(${p.branchElement})`);
    out.add(`${p.label} 십신 ${p.tenGod}`);
    out.add(`${p.label} 12운성 ${p.twelveStage}`);
    out.add(`${p.label} 납음 ${p.naYin}`);
  };
  addPillar(src.yearP);
  addPillar(src.monthP);
  addPillar(src.dayP);
  if (src.hourP) addPillar(src.hourP);

  out.add(`월지 ${src.monthP.branch}(${src.monthP.branchElement})`);
  out.add(`일지 ${src.dayP.branch}(${src.dayP.branchElement})`);
  out.add(`일간 ${src.dayStem}(${STEM_ELEMENT[src.dayStem]})`);
  out.add(`일간 강약 ${src.strength.label}`);

  for (const e of ELEMENTS) {
    out.add(`오행 ${e} ${src.elements.percent[e]}%`);
    out.add(`오행 ${e} ${src.elements.counts[e]}자`);
  }
  for (const e of src.elements.excess) out.add(`오행 ${e} 과다`);
  for (const e of src.elements.deficient) out.add(`오행 ${e} 부족`);
  out.add(`오행 최다 ${src.elements.dominant}`);

  for (const t of TEN_GODS) {
    out.add(`십신 ${t} ${src.tenGodCount[t]}자`);
    out.add(`십신 ${t}`);
  }

  out.add(`용신 후보 ${src.yongsin.element}`);
  out.add(`희신 후보 ${src.yongsin.helper}`);
  out.add('조후 화(火) 필요');
  out.add('조후 수(水) 필요');

  if (src.daeun) {
    for (const d of src.daeun.list) {
      out.add(`대운 ${d.pillar}`);
      out.add(`대운 ${d.stemTenGod}`);
    }
    out.add(`현재 대운 ${src.daeun.current.pillar}`);
    out.add(`현재 대운 ${src.daeun.current.stemTenGod}`);
    out.add(`대운수 ${src.daeun.startAge}`);
    out.add(`대운 방향 ${src.daeun.forward ? '순행' : '역행'}`);
  }

  out.add(`세운 ${src.seyun.year}`);
  out.add(`세운 ${src.seyun.pillar}`);
  out.add(`세운 ${src.seyun.stemTenGod}`);

  for (const w of src.wolun) {
    out.add(`월운 ${w.month}`);
    out.add(`월운 ${w.month} ${w.pillar}`);
    out.add(`월운 ${w.stemTenGod}`);
  }

  out.add(`공망 ${src.voidBranches.join('')}`);
  if (src.timeUnknown) out.add('시주 없음');

  // 천간·지지 관계 (일간·일지 vs 나머지 기둥)
  for (const p of [src.yearP, src.monthP, src.hourP].filter(Boolean) as PillarFacts[]) {
    for (const rel of stemRelations(src.dayStem, p.stem)) out.add(`천간 ${rel.type} ${src.dayStem}${p.stem}`);
    const a = src.dayP.branch;
    const b = p.branch;
    if (a !== b) {
      const key = [a, b].sort().join('');
      out.add(`지지 관계 ${key}`);
      out.add(`지지 ${a}${b}`);
    } else {
      out.add(`지지 관계 ${a}${a}`);
    }
  }
  return [...out];
}
