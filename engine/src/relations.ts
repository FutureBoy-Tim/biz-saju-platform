/**
 * 명리 관계 계산 — 순수 함수만.
 * LLM·네트워크 호출 없음.
 */

import {
  BRANCHES,
  BRANCH_CLASH,
  BRANCH_COMBINE,
  BRANCH_BREAK,
  BRANCH_HARM,
  BRANCH_PUNISH,
  BRANCH_TRIPLE,
  CONTROLS,
  ELEMENTS,
  GENERATES,
  NAYIN,
  STEMS,
  STEM_CLASH,
  STEM_COMBINE,
  STEM_ELEMENT,
  STEM_YINYANG,
  TWELVE_STAGE_START,
  TWELVE_STAGES,
} from './constants';
import type { Branch, Element, Stem, TenGod } from './types';

export function stemIndex(stem: Stem): number {
  return STEMS.indexOf(stem);
}
export function branchIndex(branch: Branch): number {
  return BRANCHES.indexOf(branch);
}

/** 60갑자 인덱스 (천간 0~9, 지지 0~11) */
export function ganjiIndex(stem: Stem, branch: Branch): number {
  const s = stemIndex(stem);
  const b = branchIndex(branch);
  for (let i = 0; i < 60; i++) {
    if (i % 10 === s && i % 12 === b) return i;
  }
  return 0;
}

export function stemByIndex(i: number): Stem {
  return STEMS[((i % 10) + 10) % 10];
}
export function branchByIndex(i: number): Branch {
  return BRANCHES[((i % 12) + 12) % 12];
}

/** 일간 기준 십신 */
export function tenGodOf(dayMaster: Stem, target: Stem): TenGod {
  const de = STEM_ELEMENT[dayMaster];
  const te = STEM_ELEMENT[target];
  const samePolarity = STEM_YINYANG[dayMaster] === STEM_YINYANG[target];
  if (te === de) return samePolarity ? '비견' : '겁재';
  if (GENERATES[de] === te) return samePolarity ? '식신' : '상관';
  if (CONTROLS[de] === te) return samePolarity ? '편재' : '정재';
  if (CONTROLS[te] === de) return samePolarity ? '편관' : '정관';
  return samePolarity ? '편인' : '정인';
}

export type ElementRelation = '비화' | '내가 생함' | '나를 생함' | '내가 극함' | '나를 극함';

export function elementRelation(from: Element, to: Element): ElementRelation {
  if (from === to) return '비화';
  if (GENERATES[from] === to) return '내가 생함';
  if (GENERATES[to] === from) return '나를 생함';
  if (CONTROLS[from] === to) return '내가 극함';
  return '나를 극함';
}

export interface BranchRelation {
  type: '육합' | '삼합' | '반합' | '충' | '형' | '파' | '해';
  label: string;
  element?: Element;
  /** 점수 가중 (긍정 +, 부정 -) */
  weight: number;
}

function pairsInclude<T extends string>(list: [T, T][], a: T, b: T): boolean {
  return list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** 두 지지의 관계 (여러 개일 수 있음) */
export function branchRelations(a: Branch, b: Branch): BranchRelation[] {
  const out: BranchRelation[] = [];
  if (a === b) {
    if (['진', '오', '유', '해'].includes(a)) {
      out.push({ type: '형', label: `${a}${b} 자형`, weight: -4 });
    }
    return out;
  }
  const combine = BRANCH_COMBINE.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (combine) out.push({ type: '육합', label: `${a}${b} 육합(${combine[2]})`, element: combine[2], weight: 5 });
  const triple = BRANCH_TRIPLE.find((t) => t.branches.includes(a) && t.branches.includes(b));
  if (triple) out.push({ type: '반합', label: `${a}${b} 반합(${triple.element})`, element: triple.element, weight: 3 });
  if (pairsInclude(BRANCH_CLASH, a, b)) out.push({ type: '충', label: `${a}${b} 충`, weight: -5 });
  if (pairsInclude(BRANCH_PUNISH, a, b)) out.push({ type: '형', label: `${a}${b} 형`, weight: -3 });
  if (pairsInclude(BRANCH_BREAK, a, b)) out.push({ type: '파', label: `${a}${b} 파`, weight: -2 });
  if (pairsInclude(BRANCH_HARM, a, b)) out.push({ type: '해', label: `${a}${b} 해`, weight: -2 });
  return out;
}

/** 두 천간의 관계 */
export function stemRelations(a: Stem, b: Stem): { type: '합' | '충'; label: string; element?: Element; weight: number }[] {
  const out: { type: '합' | '충'; label: string; element?: Element; weight: number }[] = [];
  const combine = STEM_COMBINE.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (combine) out.push({ type: '합', label: `${a}${b} 합(${combine[2]})`, element: combine[2], weight: 4 });
  if (pairsInclude(STEM_CLASH, a, b)) out.push({ type: '충', label: `${a}${b} 충`, weight: -3 });
  return out;
}

/** 십이운성 */
export function twelveStage(dayStem: Stem, branch: Branch): string {
  const start = branchIndex(TWELVE_STAGE_START[dayStem]);
  const b = branchIndex(branch);
  const forward = STEM_YINYANG[dayStem] === '양';
  const step = forward ? (b - start + 12) % 12 : (start - b + 12) % 12;
  return TWELVE_STAGES[step];
}

/** 납음 */
export function naYin(stem: Stem, branch: Branch): string {
  return NAYIN[Math.floor(ganjiIndex(stem, branch) / 2)];
}

/** 오행 목록 정렬 (상생 순) */
export const ELEMENT_ORDER: Element[] = ELEMENTS;

/** 천간 오행 한국어 표기 */
export function elementLabel(e: Element): string {
  return `${e}(${e})`;
}
