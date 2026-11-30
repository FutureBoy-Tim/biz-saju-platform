/**
 * 근거 토큰 헬퍼.
 *
 * 모든 해석 문장의 evidence 문자열은 ChartFacts.evidenceIndex에 실제로 존재하는
 * 토큰이어야 한다. 이 파일의 함수만 써서 evidence를 만들면 형식이 어긋나지 않는다.
 * (engine/src/chart.ts의 buildEvidenceIndex와 같은 형식)
 */

import type { ChartFacts, Element, PillarFacts, TenGod } from './types';

export const ev = {
  ganji: (p: PillarFacts) => `${p.label} ${p.ganji}`,
  stem: (p: PillarFacts) => `${p.label} ${p.stem}(${p.stemElement})`,
  branch: (p: PillarFacts) => `${p.label} 지지 ${p.branch}(${p.branchElement})`,
  tenGod: (p: PillarFacts) => `${p.label} 십신 ${p.tenGod}`,
  stage: (p: PillarFacts) => `${p.label} 12운성 ${p.twelveStage}`,
  nayin: (p: PillarFacts) => `${p.label} 납음 ${p.naYin}`,

  monthBranch: (f: ChartFacts) => `월지 ${f.pillars.month.branch}(${f.pillars.month.branchElement})`,
  dayBranch: (f: ChartFacts) => `일지 ${f.pillars.day.branch}(${f.pillars.day.branchElement})`,
  dayMaster: (f: ChartFacts) => `일간 ${f.dayMaster.stem}(${f.dayMaster.element})`,
  strength: (f: ChartFacts) => `일간 강약 ${f.strength.label}`,

  element: (f: ChartFacts, e: Element) => `오행 ${e} ${f.elements.percent[e]}%`,
  elementCount: (f: ChartFacts, e: Element) => `오행 ${e} ${f.elements.counts[e]}자`,
  excess: (_f: ChartFacts, e: Element) => `오행 ${e} 과다`,
  deficient: (_f: ChartFacts, e: Element) => `오행 ${e} 부족`,
  dominant: (f: ChartFacts) => `오행 최다 ${f.elements.dominant}`,

  tenGodCount: (f: ChartFacts, t: TenGod) => `십신 ${t} ${f.tenGodCount[t]}자`,
  tenGodName: (_f: ChartFacts, t: TenGod) => `십신 ${t}`,

  yongsin: (f: ChartFacts) => `용신 후보 ${f.yongsin.element}`,
  helper: (f: ChartFacts) => `희신 후보 ${f.yongsin.helper}`,

  daeunNow: (f: ChartFacts) => (f.daeun ? `현재 대운 ${f.daeun.current.pillar}` : '시주 없음'),
  daeunGod: (f: ChartFacts) => (f.daeun ? `현재 대운 ${f.daeun.current.stemTenGod}` : '시주 없음'),
  daeunItem: (pillar: string) => `대운 ${pillar}`,
  daeunDirection: (f: ChartFacts) => `대운 방향 ${f.daeun?.forward ? '순행' : '역행'}`,

  seyun: (f: ChartFacts) => `세운 ${f.seyun.pillar}`,
  seyunGod: (f: ChartFacts) => `세운 ${f.seyun.stemTenGod}`,

  wolun: (_f: ChartFacts, month: string) => `월운 ${month}`,
  wolunGod: (f: ChartFacts, month: string) => {
    const w = f.wolun.find((x) => x.month === month);
    return w ? `월운 ${w.stemTenGod}` : `월운 ${month}`;
  },

  void: (f: ChartFacts) => `공망 ${f.voidBranches.join('')}`,
  noHour: (_f: ChartFacts) => '시주 없음',
  johuFire: (_f: ChartFacts) => '조후 화(火) 필요',
  johuWater: (_f: ChartFacts) => '조후 수(水) 필요',
  stemRelation: (a: string, b: string) => `천간 합 ${a}${b}`,
  branchPair: (a: string, b: string) => `지지 ${a}${b}`,
  branchPairKey: (a: string, b: string) => `지지 관계 ${[a, b].sort().join('')}`,
};

/** 차트에서 자주 쓰는 세력 요약 */
export function tenGodGroups(f: ChartFacts): { bigyeop: number; siksang: number; jaeseong: number; gwanseong: number; inseong: number } {
  return {
    bigyeop: f.tenGodCount['비견'] + f.tenGodCount['겁재'],
    siksang: f.tenGodCount['식신'] + f.tenGodCount['상관'],
    jaeseong: f.tenGodCount['편재'] + f.tenGodCount['정재'],
    gwanseong: f.tenGodCount['편관'] + f.tenGodCount['정관'],
    inseong: f.tenGodCount['편인'] + f.tenGodCount['정인'],
  };
}
