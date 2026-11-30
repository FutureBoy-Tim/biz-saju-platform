/**
 * ③ 개업·계약·론칭 길일과 월별 경영 흐름
 *
 * 계산: 일진(60갑자) + 절기 월건 기반 12신(建除) + 황도/흑도 + 손없는 날(음력 9·0일)
 *       + 대표 일간·일지와의 생극·합충 + 세운 보정
 * 판정은 전통 통용 규칙이며, "이 날이면 성공한다"는 보장이 아니다.
 */

import { solarToLunar } from 'manseryeok';
import {
  AUSPICIOUS_OFFICERS,
  BRANCHES,
  eventByKey,
  INAUSPICIOUS_OFFICERS,
  TWELVE_OFFICERS,
  type EventProfile,
} from './constants';
import { sajuMonthTermOf } from './chart';
import { ev } from './evidence';
import { withJosa } from './korean';
import { branchIndex, branchRelations, elementRelation, stemIndex, stemRelations } from './relations';
import { BRANCH_ELEMENT, STEM_ELEMENT } from './constants';
import type { Branch, ChartFacts, EvidenceLine, Stem, TenGod } from './types';

const DAY_MS = 86400000;
const ANCHOR_UTC = Date.UTC(1992, 9, 24); // 1992-10-24 = 계유일 (index 9)
const ANCHOR_INDEX = 9;

export interface DayGanzhi {
  index: number;
  stem: Stem;
  branch: Branch;
  ganji: string;
}

/** 임의 날짜의 일진 (60갑자 연속) */
export function dayGanzhi(date: Date): DayGanzhi {
  const utc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const diff = Math.round((utc - ANCHOR_UTC) / DAY_MS);
  const index = (((ANCHOR_INDEX + diff) % 60) + 60) % 60;
  const stem = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'][index % 10] as Stem;
  const branch = BRANCHES[index % 12];
  return { index, stem, branch, ganji: `${stem}${branch}` };
}

/** 절기 월건 기준 12신 */
export function officerOf(date: Date, ganji: DayGanzhi): { officer: string; monthBranch: Branch } {
  const noon = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 3, 0); // KST 12:00
  const { since } = (() => {
    const { termMonth } = sajuMonthTermOf(noon);
    return { since: termMonth };
  })();
  const monthBranch = BRANCHES[(since + 1) % 12];
  const idx = (branchIndex(ganji.branch) - branchIndex(monthBranch) + 12) % 12;
  return { officer: TWELVE_OFFICERS[idx], monthBranch };
}

export interface LuckyDay {
  date: string;
  weekday: string;
  ganji: string;
  officer: string;
  isHwangdo: boolean;
  lunarLabel: string;
  isSonEomneun: boolean;
  score: number;
  reasons: EvidenceLine[];
  cautions: string[];
  /** 이 날짜에만 유효한 근거 토큰 (리포트 evidencePool에 등록) */
  tokens: string[];
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function fmt(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

export function computeLuckyDays(
  facts: ChartFacts,
  eventKey: string,
  opts: { from?: Date; days?: number } = {},
): { event: EventProfile; days: LuckyDay[]; best: LuckyDay[]; avoid: LuckyDay[] } {
  const event = eventByKey(eventKey);
  const from = opts.from ?? new Date();
  const span = opts.days ?? 90;
  const start = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  const dayStem = facts.dayMaster.stem;
  const dayBranch = facts.pillars.day.branch;
  const out: LuckyDay[] = [];

  for (let i = 0; i < span; i++) {
    const d = new Date(start.getTime() + i * DAY_MS);
    const g = dayGanzhi(d);
    const { officer } = officerOf(d, g);
    const lunar = solarToLunar(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    const isHwangdo = AUSPICIOUS_OFFICERS.includes(officer);
    const isBlack = INAUSPICIOUS_OFFICERS.includes(officer);
    const isSon = lunar.day % 10 === 9 || lunar.day % 10 === 0;

    let score = 44;
    const reasons: EvidenceLine[] = [];
    const cautions: string[] = [];
    const tokens = [
      `일진 ${g.ganji}`,
      `12신 ${officer}`,
      `음력 ${lunar.month}월 ${lunar.day}일`,
      isHwangdo ? '황도일' : '흑도일',
    ];

    if (event.prefer.includes(officer)) {
      score += 22;
      reasons.push({
        text: `12신 ${officer} — ${event.label}에 통용되는 날입니다(선호: ${event.prefer.join('·')}).`,
        evidence: [`일진 ${g.ganji}`, `12신 ${officer}`],
      });
    } else if (event.avoid.includes(officer)) {
      score -= 26;
      cautions.push(`12신 ${officer} — ${event.label}에는 피하는 편이 좋은 날입니다.`);
    } else {
      reasons.push({
        text: `12신 ${officer} — 중립입니다. 다른 조건(대표 일간과의 관계)이 좋으면 후보로 남길 수 있습니다.`,
        evidence: [`일진 ${g.ganji}`, `12신 ${officer}`],
      });
    }
    if (isHwangdo) score += 6;
    if (isBlack) score -= 4;

    // 천간 관계
    const srels = stemRelations(dayStem, g.stem);
    if (srels.some((r) => r.type === '합')) {
      score += 10;
      reasons.push({
        text: `일진 천간 ${withJosa(g.stem, '이/가')} 대표 일간 ${withJosa(dayStem, '과/와')} 합합니다. 사람을 만나고 조건을 맞추는 자리에 유리합니다.`,
        evidence: [`일진 ${g.ganji}`, ev.dayMaster(facts), `천간 합 ${dayStem}${g.stem}`],
      });
    }
    if (srels.some((r) => r.type === '충')) {
      score -= 10;
      cautions.push(`일진 천간 ${withJosa(g.stem, '이/가')} 대표 일간과 충합니다. 서명·발표는 다른 날로 미루는 편이 낫습니다.`);
    }
    const erel = elementRelation(STEM_ELEMENT[dayStem], STEM_ELEMENT[g.stem]);
    if (erel === '내가 생함' || erel === '나를 생함') score += 5;
    if (erel === '나를 극함') score -= 5;

    // 지지 관계
    const brels = branchRelations(dayBranch, g.branch);
    for (const r of brels) {
      score += r.weight * 2;
      if (r.weight > 0) {
        reasons.push({
          text: `일진 지지 ${withJosa(g.branch, '이/가')} 대표 일지 ${withJosa(dayBranch, '과/와')} ${r.label} 관계입니다. ${event.label} 날의 흐름이 부드럽습니다.`,
          evidence: [`일진 ${g.ganji}`, ev.branch(facts.pillars.day), r.label],
        });
        tokens.push(r.label);
      } else {
        cautions.push(`일진 지지 ${withJosa(g.branch, '이/가')} 대표 일지 ${dayBranch}${r.label}합니다.`);
        tokens.push(r.label);
      }
    }

    // 손없는 날
    if (isSon) {
      tokens.push('손없는 날');
      if (event.key === 'open' || event.key === 'move') {
        score += 5;
        reasons.push({
          text: `음력 ${lunar.month}월 ${lunar.day}일로 손없는 날입니다. 문을 열고 자리를 잡는 일에 통용됩니다.`,
          evidence: [`음력 ${lunar.month}월 ${lunar.day}일`, '손없는 날'],
        });
      } else if (event.key === 'contract') {
        score -= 3;
        cautions.push('손없는 날은 계약·서명보다 개업·이전에 쓰는 날로 봅니다.');
      }
    }

    // 세운 보정
    const seyunRel = stemRelations(dayStem, facts.seyun.stem);
    if (seyunRel.some((r) => r.type === '합')) score += 3;

    score = Math.max(8, Math.min(96, Math.round(score)));

    out.push({
      date: fmt(d),
      weekday: WEEKDAYS[d.getUTCDay()],
      ganji: g.ganji,
      officer,
      isHwangdo,
      lunarLabel: `음력 ${lunar.isLeapMonth ? '윤' : ''}${lunar.month}월 ${lunar.day}일`,
      isSonEomneun: isSon,
      score,
      reasons,
      cautions,
      tokens,
    });
  }

  const sorted = [...out].sort((a, b) => b.score - a.score);
  const best = sorted.slice(0, 5);
  const avoid = [...out].sort((a, b) => a.score - b.score).slice(0, 3);

  // 후보가 몰리지 않도록 날짜 간 최소 간격을 두고 상위 5개를 고른다.
  const spaced: LuckyDay[] = [];
  for (const d of sorted) {
    if (spaced.length >= 5) break;
    if (spaced.every((s) => Math.abs(Date.parse(s.date) - Date.parse(d.date)) >= 5 * DAY_MS)) spaced.push(d);
  }

  const chosen = (spaced.length ? spaced : best).slice().sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  return { event, days: out, best: chosen, avoid };
}

export interface MonthTheme {
  month: string;
  pillar: string;
  tenGod: TenGod;
  title: string;
  focus: string;
  action: string;
  evidence: string[];
  tokens: string[];
}

const MONTH_THEME: Record<TenGod, { title: string; focus: string; action: string }> = {
  비견: { title: '사람과 역할 정리', focus: '누구와 함께 할지 정하는 달', action: '파트너·채용 조건을 문서로 남깁니다.' },
  겁재: { title: '경쟁과 비용 점검', focus: '점유와 누수를 동시에 보는 달', action: '고정비 상위 항목을 하나씩 확인합니다.' },
  식신: { title: '제품 완성', focus: '만들어 둔 것을 다듬는 달', action: '고객이 반복해서 찾는 이유를 한 줄로 정리합니다.' },
  상관: { title: '알리는 일', focus: '표현과 개선이 성과를 만드는 달', action: '콘텐츠·제안서를 한 건 더 꺼냅니다.' },
  편재: { title: '기회 포착', focus: '새 거래처·채널을 여는 달', action: '단가와 조건을 먼저 정하고 만납니다.' },
  정재: { title: '수익 구조 잠그기', focus: '현금 흐름을 숫자로 잠그는 달', action: '지출 상위 3개 항목을 재협상합니다.' },
  편관: { title: '결단과 구조 개편', focus: '미뤄 둔 결정을 처리하는 달', action: '중단할 일 하나를 정해 공표합니다.' },
  정관: { title: '조직과 계약', focus: '규칙이 자산이 되는 달', action: '계약서와 역할 기술서를 갱신합니다.' },
  편인: { title: '차별화 연구', focus: '남들이 안 보는 각도를 찾는 달', action: '경쟁사 3곳을 분석해 한 장으로 정리합니다.' },
  정인: { title: '자산화', focus: '배운 것을 상품으로 바꾸는 달', action: '교육·자문 상품의 목차를 만듭니다.' },
};

export function computeMonthThemes(facts: ChartFacts): MonthTheme[] {
  return facts.wolun.map((w) => {
    const t = MONTH_THEME[w.stemTenGod];
    return {
      month: w.month,
      pillar: w.pillar,
      tenGod: w.stemTenGod,
      title: t.title,
      focus: t.focus,
      action: t.action,
      evidence: [`월운 ${w.month}`, `월운 ${w.month} ${w.pillar}`, `월운 ${w.stemTenGod}`],
      tokens: [`월운 ${w.month}`, `월운 ${w.month} ${w.pillar}`, `월운 ${w.stemTenGod}`],
    };
  });
}

/** 대표 일간과 특정 연·월의 관계 요약 (리포트 머리말용) */
export function yearHeadline(facts: ChartFacts): EvidenceLine {
  const rel = elementRelation(facts.dayMaster.element, facts.seyun.element);
  const label =
    rel === '비화' ? '같은 기운으로 힘이 실리는 해' :
    rel === '나를 생함' ? '지원이 들어오는 해' :
    rel === '내가 생함' ? '에너지를 밖으로 쓰는 해' :
    rel === '내가 극함' ? '내가 통제권을 쥐는 해' : '압박이 들어오는 해';
  return {
    text: `${facts.seyun.year}년은 세운 ${facts.seyun.pillar}(${facts.seyun.stemTenGod})로, 대표 일간 기준 ${label}입니다.`,
    evidence: [ev.seyun(facts), ev.seyunGod(facts), ev.dayMaster(facts)],
  };
}

/** 천간 인덱스 유틸 (외부 노출용) */
export { stemIndex, BRANCH_ELEMENT };
