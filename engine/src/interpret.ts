/**
 * 해석 리포트 조립 — 규칙 기반 템플릿.
 *
 * 이 MVP는 LLM을 호출하지 않는다(정적 배포, 서버 없음). 대신 ChartFacts에서 계산된 값만
 * 문장 틀에 넣어 해석을 만든다. 그래서 모든 문장이 검증 가능한 근거를 가진다.
 * LLM 해석 레이어(api/interpret)는 P2에서 같은 스키마로 교체한다.
 */

import {
  ELEMENT_DAY_MASTER,
  ELEMENT_HANJA,
  TEN_GOD_BUSINESS,
  TEN_GODS,
  type EventProfile,
  type IndustryProfile,
} from './constants';
import { computeCompat, type CompatResult } from './compat';
import { ev } from './evidence';
import { computeIndustryFit, type FitGrade, type IndustryFit } from './industry';
import { computeBrandGuide, type BrandGuide } from './brand';
import { computeLuckyDays, computeMonthThemes, yearHeadline, type LuckyDay, type MonthTheme } from './luckdays';
import { branchRelations } from './relations';
import type { Branch, ChartFacts, Element, EvidenceLine, TenGod } from './types';

export const DISCLAIMER =
  '본 리포트는 전통 명리학을 현대적으로 해석한 참고 자료이며, 의료·법률·세무·투자 자문이 아닙니다. 사업상 최종 결정과 그 결과는 이용자에게 있습니다.';

export type ProductCode = 'biz40' | 'people' | 'lucky' | 'brand';

export interface Sentence {
  text: string;
  evidence: string[];
  /** 피해야 할 표현을 그대로 인용하는 문장 — 금지 표현 검사에서 제외한다 */
  quoted?: boolean;
}

export interface Section {
  id: string;
  title: string;
  sentences: Sentence[];
  note?: string;
}

export interface ProductReport<T = unknown> {
  code: ProductCode;
  title: string;
  subtitle: string;
  grade?: string;
  freeLines: Sentence[];
  sections: Section[];
  evidencePool: string[];
  payload: T;
  disclaimer: string;
}

const SEASON: Record<Branch, '봄' | '여름' | '가을' | '겨울'> = {
  인: '봄', 묘: '봄', 진: '봄',
  사: '여름', 오: '여름', 미: '여름',
  신: '가을', 유: '가을', 술: '가을',
  해: '겨울', 자: '겨울', 축: '겨울',
};

const SEASON_NOTE: Record<string, string> = {
  봄: '새로 벌이는 판단이 빨라지고 마무리가 느슨해지기 쉽습니다. 시작한 일의 종료 조건을 함께 적어 두십시오.',
  여름: '속도와 확산에 강하고 비용 관리가 느슨해지기 쉽습니다. 지출 승인 기준을 먼저 정해 두십시오.',
  가을: '기준과 성과를 따지는 힘이 강하고 관계의 온도가 낮아지기 쉽습니다. 사람을 평가할 때 이유를 말로 붙이십시오.',
  겨울: '정보를 모으고 준비하는 힘이 강하고 결정을 미루기 쉽습니다. 결정 기한을 달력에 먼저 못 박으십시오.',
};

const STRENGTH_TEXT: Record<string, string> = {
  신강: '주도권을 쥐고 판을 미는 힘이 있습니다. 다만 사람을 쓰는 비용이 크게 느껴져, 위임 기준을 숫자로 정해 두어야 합니다.',
  신약: '혼자 밀기보다 구조를 갖추고 실력을 쌓는 쪽이 편합니다. 판을 키우기 전에 반복되는 수익을 먼저 만드는 편이 낫습니다.',
  중화: '균형이 잡혀 있어 역할을 넓히는 데 유리합니다. 대신 무엇을 먼저 할지는 스스로 정해야 합니다.',
};

const STAGE_TEXT: Record<string, string> = {
  장생: '기운이 막 올라오는 자리입니다. 지금 벌이는 일은 오래 갑니다.',
  목욕: '기운이 흔들리는 자리입니다. 결정 전에 한 번 더 확인하는 습관이 값을 합니다.',
  관대: '기운이 자리를 잡아 가는 자리입니다. 역할을 넓혀도 소화됩니다.',
  임관: '기운이 일을 맡을 만큼 올라온 자리입니다. 책임을 지는 자리에 어울립니다.',
  제왕: '기운이 가장 강한 자리입니다. 밀어붙이는 힘이 크지만 주변을 지치게 하기 쉽습니다.',
  쇠: '힘을 비축하는 자리입니다. 새로 벌이기보다 이미 벌인 것을 정리합니다.',
  병: '기운이 약해지는 자리입니다. 사람과 일의 수를 줄이는 편이 낫습니다.',
  사: '안으로 정리하는 자리입니다. 문서와 자산을 남기는 일이 성과가 됩니다.',
  묘: '감추고 저장하는 자리입니다. 공개보다 준비에 시간을 쓰십시오.',
  절: '끊고 다시 시작하는 자리입니다. 중단 결정이 오히려 이득이 됩니다.',
  태: '새 기운이 잉태되는 자리입니다. 아직 드러내지 말고 형태를 만드십시오.',
  양: '기운이 자라기 시작하는 자리입니다. 작게 시험하고 반응을 보십시오.',
};

const EXCESS_TEXT: Record<Element, string> = {
  목: '벌이는 일이 많아지고 마무리가 밀립니다.',
  화: '확산과 홍보에 힘이 쏠려 수익 구조가 늦게 잡힙니다.',
  토: '안정에 머물러 기회를 흘려보내기 쉽습니다.',
  금: '기준이 강해 사람을 고르는 문턱이 높아집니다.',
  수: '선택지를 넓게 두다 결정이 늦어집니다.',
};

const DEFICIENT_TEXT: Record<Element, string> = {
  목: '새로운 시도를 시작하는 힘이 약해, 계획만 남고 실행이 밀릴 수 있습니다.',
  화: '알리고 드러내는 힘이 약해, 좋은 것을 만들어도 시장에 닿지 않습니다.',
  토: '현장과 운영을 붙잡는 힘이 약해, 일이 사람에게 의존합니다.',
  금: '기준과 마감을 세우는 힘이 약해, 단가와 조건이 흔들립니다.',
  수: '정보를 모으고 흐름을 읽는 힘이 약해, 판단이 늦거나 좁아집니다.',
};

function topTenGods(facts: ChartFacts, n: number): { god: TenGod; count: number }[] {
  return TEN_GODS.map((g) => ({ god: g, count: facts.tenGodCount[g] }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count || TEN_GODS.indexOf(a.god) - TEN_GODS.indexOf(b.god))
    .slice(0, n);
}

function weakTenGods(facts: ChartFacts, n: number): { god: TenGod; count: number }[] {
  return TEN_GODS.map((g) => ({ god: g, count: facts.tenGodCount[g] }))
    .sort((a, b) => a.count - b.count || TEN_GODS.indexOf(a.god) - TEN_GODS.indexOf(b.god))
    .slice(0, n);
}

function monthAction(facts: ChartFacts, index = 0): Sentence | null {
  const w = facts.wolun[index];
  if (!w) return null;
  const t = TEN_GOD_BUSINESS[w.stemTenGod];
  return {
    text: `${w.month}은 ${w.pillar}(${w.stemTenGod})의 달입니다. ${t.role} 쪽으로 한 걸음 움직이면 성과가 남습니다.`,
    evidence: [`월운 ${w.month}`, `월운 ${w.month} ${w.pillar}`, `월운 ${w.stemTenGod}`],
  };
}

/** 무료 3줄 미니 진단 — 결과 화면 상단에 즉시 노출 */
export function freeDiagnosis(facts: ChartFacts): Sentence[] {
  const top = topTenGods(facts, 1)[0];
  const weak = weakTenGods(facts, 1)[0];
  const lines: Sentence[] = [];

  if (top) {
    const t = TEN_GOD_BUSINESS[top.god];
    lines.push({
      text: `강점: ${top.god} ${top.count}자가 가장 두텁습니다. ${t.strength}이 강점이고, ${t.role}에서 먼저 성과가 납니다.`,
      evidence: [ev.tenGodCount(facts, top.god), ev.dayMaster(facts)],
    });
  }
  const exEl = facts.elements.excess[0];
  if (exEl) {
    lines.push({
      text: `병목: ${exEl} ${facts.elements.percent[exEl]}%가 과다합니다. ${EXCESS_TEXT[exEl]} 용신 후보 ${facts.yongsin.element}을 의사결정 기준에 두십시오.`,
      evidence: [ev.excess(facts, exEl), ev.element(facts, exEl), ev.yongsin(facts)],
    });
  } else if (weak) {
    const t = TEN_GOD_BUSINESS[weak.god];
    lines.push({
      text: `병목: ${weak.god} ${weak.count}자가 가장 얇습니다. ${t.risk}. 이 부분은 사람이나 절차로 메우십시오.`,
      evidence: [ev.tenGodCount(facts, weak.god), ev.dayMaster(facts)],
    });
  }
  const action = monthAction(facts);
  if (action) lines.push({ text: `이번 달: ${action.text}`, evidence: action.evidence });
  return lines.slice(0, 3);
}

/* ------------------------------------------------------------------ */
/* ① 대표 사주 + 업종 궁합                                              */
/* ------------------------------------------------------------------ */

export interface BizPayload {
  industryFit: IndustryFit;
  topGods: { god: TenGod; count: number }[];
  weakGods: { god: TenGod; count: number }[];
}

export function buildBizReport(facts: ChartFacts, industryKey: string): ProductReport<BizPayload> {
  const fit = computeIndustryFit(facts, industryKey);
  const tops = topTenGods(facts, 3);
  const weaks = weakTenGods(facts, 3);
  const day = facts.pillars.day;
  const month = facts.pillars.month;
  const dm = ELEMENT_DAY_MASTER[facts.dayMaster.element];
  const season = SEASON[month.branch];

  const sections: Section[] = [];

  const won: Sentence[] = [
    {
      text: `일간 ${facts.dayMaster.stem}(${facts.dayMaster.element}·${facts.dayMaster.yinYang})은 ${dm.image}에 비유됩니다. ${dm.traits[0]}, ${dm.traits[1]}이 기본 자원입니다.`,
      evidence: [ev.dayMaster(facts), ev.ganji(day)],
    },
    {
      text: `월지 ${month.branch}(${month.branchElement})는 ${season}의 기운입니다. ${SEASON_NOTE[season]}`,
      evidence: [ev.monthBranch(facts), ev.ganji(month)],
    },
    {
      text: `${facts.strength.label} 구조입니다(지원 ${facts.strength.support} 대 소모 ${facts.strength.drain}). ${STRENGTH_TEXT[facts.strength.label]}`,
      evidence: [ev.strength(facts), ev.dayMaster(facts)],
    },
    {
      text: `일지 ${day.branch}의 12운성은 ${day.twelveStage}입니다. ${STAGE_TEXT[day.twelveStage] ?? ''}`,
      evidence: [ev.stage(day), ev.ganji(day)],
    },
    {
      text: `용신 후보는 ${facts.yongsin.element}(${ELEMENT_HANJA[facts.yongsin.element]}), 희신 후보는 ${facts.yongsin.helper}입니다. ${facts.yongsin.method}.`,
      evidence: [ev.yongsin(facts), ev.helper(facts), ev.strength(facts)],
    },
  ];
  sections.push({ id: 'won', title: '원국 — 대표의 기본기', sentences: won });

  const strengths: Sentence[] = tops.map((t) => {
    const b = TEN_GOD_BUSINESS[t.god];
    return {
      text: `${t.god} ${t.count}자 — ${b.strength}. ${b.role}에서 힘이 나옵니다.`,
      evidence: [ev.tenGodCount(facts, t.god), ev.dayMaster(facts)],
    };
  });
  if (facts.daeun) {
    strengths.push({
      text: `현재 대운 ${facts.daeun.current.pillar}(${facts.daeun.current.stemTenGod})이 이 강점을 받쳐 주는 구간입니다(${facts.daeun.current.startAge}세부터).`,
      evidence: [ev.daeunNow(facts), ev.daeunGod(facts)],
    });
  }
  sections.push({ id: 'strengths', title: '강점 자원 3', sentences: strengths });

  const bottlenecks: Sentence[] = [];
  for (const e of facts.elements.excess.slice(0, 1)) {
    bottlenecks.push({
      text: `${e} 과다(${facts.elements.percent[e]}%) — ${EXCESS_TEXT[e]} 결정을 내릴 때 ${facts.yongsin.element} 기운의 사람이나 절차를 한 단계 끼워 넣으십시오.`,
      evidence: [ev.excess(facts, e), ev.element(facts, e), ev.yongsin(facts)],
    });
  }
  for (const e of facts.elements.deficient.slice(0, 1)) {
    bottlenecks.push({
      text: `${e} 부족(${facts.elements.percent[e]}%) — ${DEFICIENT_TEXT[e]}`,
      evidence: [ev.deficient(facts, e), ev.element(facts, e)],
    });
  }
  for (const w of weaks.slice(0, 1)) {
    bottlenecks.push({
      text: `${w.god} ${w.count}자 — ${TEN_GOD_BUSINESS[w.god].risk}. 이 영역은 사람을 두거나 절차로 메우는 편이 낫습니다.`,
      evidence: [ev.tenGodCount(facts, w.god)],
    });
  }
  for (const p of [month, facts.pillars.year]) {
    const rels = branchRelations(day.branch, p.branch);
    const bad = rels.find((r) => r.weight < 0);
    if (bad) {
      bottlenecks.push({
        text: `일지 ${day.branch}와 ${p.label} ${p.branch}가 ${bad.label} 관계입니다. 같은 방식이 반복해서 어긋나는 지점이니, 그 자리의 판단은 한 사람에게 맡기지 마십시오.`,
        evidence: [ev.ganji(day), ev.ganji(p), ev.branchPairKey(day.branch, p.branch)],
      });
    }
  }
  if (bottlenecks.length < 3) {
    const w = weaks[Math.min(1, weaks.length - 1)];
    if (w) {
      bottlenecks.push({
        text: `${w.god} ${w.count}자 — ${TEN_GOD_BUSINESS[w.god].risk}. 이 영역은 사람을 두거나 절차로 메우는 편이 낫습니다.`,
        evidence: [ev.tenGodCount(facts, w.god)],
      });
    }
  }
  sections.push({ id: 'bottlenecks', title: '병목 3', sentences: bottlenecks.slice(0, 3) });

  const fitSection: Sentence[] = [
    {
      text: `${fit.industry.label} 적합도는 ${fit.grade}(${fit.score}점)입니다. 업종의 중심 오행은 ${fit.industry.elements[0]}, 보조는 ${fit.industry.elements[1]}입니다.`,
      evidence: [ev.element(facts, fit.industry.elements[0]), ev.element(facts, fit.industry.elements[1]), ev.yongsin(facts)],
    },
    ...fit.reasons,
    ...fit.cautions,
  ];
  sections.push({
    id: 'industry',
    title: '업종·사업모델 궁합',
    note: '점수는 적성 판정이 아니라, 어디에 힘을 실을지 정하는 참고값입니다.',
    sentences: fitSection,
  });

  const windows: Sentence[] = [yearHeadline(facts)];
  const favorable = facts.wolun.filter((w) => ['정재', '편재', '정관', '식신', '상관'].includes(w.stemTenGod)).slice(0, 2);
  for (const w of favorable) {
    windows.push({
      text: `${w.month}(${w.pillar}·${w.stemTenGod}) — ${TEN_GOD_BUSINESS[w.stemTenGod].role} 관련 결정을 이 달에 묶어 두면 판단이 빨라집니다.`,
      evidence: [`월운 ${w.month}`, `월운 ${w.month} ${w.pillar}`, `월운 ${w.stemTenGod}`],
    });
  }
  if (windows.length === 1) {
    windows.push({
      text: facts.daeun
        ? `두드러지는 달이 없으면 대운 흐름으로 봅니다. 현재 대운 ${facts.daeun.current.pillar} 구간에서 ${facts.daeun.current.stemTenGod} 기운을 쓰는 일을 한 건으로 좁히십시오.`
        : '두드러지는 달이 없으면 대운 흐름으로 봅니다. 성별을 입력하면 대운까지 함께 계산됩니다.',
      evidence: facts.daeun ? [ev.daeunNow(facts), ev.daeunGod(facts)] : [ev.seyun(facts)],
    });
  }
  sections.push({ id: 'thisyear', title: `${facts.seyun.year}년 승부처`, sentences: windows });

  const cautions: Sentence[] = [];
  if (facts.elements.excess[0]) {
    const e = facts.elements.excess[0];
    cautions.push({
      text: `${e} 기운이 넘치는 상태에서 같은 방향으로 한 번 더 확장하는 결정. ${EXCESS_TEXT[e]} 새 지점·새 채널을 늘리기 전에 기존 것의 전환율을 먼저 올리십시오.`,
      evidence: [ev.excess(facts, e), ev.element(facts, e)],
    });
  }
  if (facts.strength.label === '신약') {
    cautions.push({
      text: '사람을 크게 늘리는 결정. 지금 구조에서는 관리 비용이 수익보다 먼저 늘어납니다. 한 명을 채용하더라도 3개월 뒤 숫자로 검증할 항목을 함께 정하십시오.',
      evidence: [ev.strength(facts), ev.dayMaster(facts)],
    });
  } else {
    cautions.push({
      text: '말로만 하는 파트너십. 지분·역할·손익을 문서로 남기지 않은 동업은 이 구조에서 감정 소모로 돌아옵니다.',
      evidence: [ev.strength(facts), ev.tenGodCount(facts, '비견')],
    });
  }
  cautions.push({
    text: `중요한 계약을 세운 ${facts.seyun.pillar}의 기세만 믿고 서두르는 결정. 세운은 흐름이고, 조건은 문서에서 확인해야 합니다.`,
    evidence: [ev.seyun(facts), ev.seyunGod(facts)],
  });
  sections.push({ id: 'cautions', title: '피해야 할 결정 2', sentences: cautions.slice(0, 2) });

  const daeunSection: Sentence[] = [];
  if (facts.daeun) {
    const cur = facts.daeun.current;
    const next = facts.daeun.list[cur.index + 1];
    daeunSection.push({
      text: `대운은 ${facts.daeun.forward ? '순행' : '역행'}으로 흐르고, 대운수는 ${facts.daeun.startAge}입니다. 현재는 ${cur.pillar}(${cur.stemTenGod}) 구간(${cur.startAge}세~${cur.startAge + 9}세)입니다.`,
      evidence: [ev.daeunDirection(facts), ev.daeunNow(facts), ev.daeunGod(facts)],
    });
    daeunSection.push({
      text: `${cur.stemTenGod} 대운의 과제는 "${TEN_GOD_BUSINESS[cur.stemTenGod].role}"입니다. 강점은 ${TEN_GOD_BUSINESS[cur.stemTenGod].strength}, 주의할 점은 ${TEN_GOD_BUSINESS[cur.stemTenGod].risk}입니다.`,
      evidence: [ev.daeunNow(facts), ev.daeunGod(facts)],
    });
    if (next) {
      daeunSection.push({
        text: `다음 대운 ${next.pillar}(${next.stemTenGod})는 ${next.startAge}세부터입니다. 지금 구간에서 만들어 둔 구조가 다음 구간의 바탕이 되므로, 이번 10년은 ${cur.stemTenGod} 과제를 문서와 습관으로 남기는 데 쓰십시오.`,
        evidence: [ev.daeunItem(next.pillar), ev.daeunNow(facts)],
      });
    }
  } else {
    daeunSection.push({
      text: '성별을 입력하지 않아 대운 방향을 계산하지 않았습니다. 대운은 순행·역행이 성별과 연간의 음양으로 갈리므로, 성별을 넣으면 10년 단위 흐름까지 열립니다.',
      evidence: [ev.seyun(facts)],
    });
  }
  sections.push({ id: 'daeun', title: '대운 흐름', sentences: daeunSection });

  const memo: Sentence[] = [];
  const ma = monthAction(facts);
  if (ma) memo.push(ma);
  memo.push({
    text: `이번 분기 확인 항목: ① ${fit.industry.decisionPoints[0]}의 기한 ② ${fit.industry.decisionPoints[1] ?? '핵심 인력'}의 역할 문서 ③ 용신 ${facts.yongsin.element} 기운을 쓰는 루틴 하나(사람·장소·시간 중 하나).`,
    evidence: [ev.yongsin(facts), ev.element(facts, fit.industry.elements[0])],
  });
  sections.push({ id: 'memo', title: '실행 메모', sentences: memo });

  return {
    code: 'biz40',
    title: '대표 사주 · 업종 궁합 진단',
    subtitle: `${fit.industry.label} · ${facts.solarDate} 출생`,
    grade: `${fit.grade} ${fit.score}`,
    freeLines: freeDiagnosis(facts),
    sections,
    evidencePool: [],
    payload: { industryFit: fit, topGods: tops, weakGods: weaks },
    disclaimer: DISCLAIMER,
  };
}

/* ------------------------------------------------------------------ */
/* ② 사람 궁합                                                          */
/* ------------------------------------------------------------------ */

export interface PeoplePayload {
  compat: CompatResult;
  nameA: string;
  nameB: string;
  chartB: ChartFacts;
}

export function buildPeopleReport(a: ChartFacts, b: ChartFacts, nameB: string): ProductReport<PeoplePayload> {
  const nameA = a.input.name?.trim() || '대표';
  const c = computeCompat(a, b, nameB);
  const sections: Section[] = [];

  sections.push({
    id: 'summary',
    title: '관계 요약',
    sentences: [
      { text: c.headline, evidence: [c.tokens[0], `관계 ${c.grade}`] },
      {
        text: `궁합 점수는 ${c.score}점(${c.grade})입니다. 점수는 관계의 성질을 정리한 값이며, 성공이나 실패를 예고하지 않습니다.`,
        evidence: [`A 일간 ${a.dayMaster.stem}(${a.dayMaster.element})`, `B 일간 ${b.dayMaster.stem}(${b.dayMaster.element})`],
      },
    ],
  });

  sections.push({ id: 'synergy', title: '시너지', sentences: c.synergies });

  const frictionSentences: Sentence[] = [...c.frictions];
  const hasClash = c.tokens.some((t) => t.includes('충'));
  frictionSentences.push({
    text: hasClash
      ? '대화법: 결론부터 말하지 말고 "내가 이해한 것"을 한 번 되짚은 뒤 요구를 말하십시오. 충이 있는 조합은 속도보다 확인이 관계를 지킵니다.'
      : '대화법: 결정이 필요한 사안은 문서로 먼저 보내고, 얼굴로는 확인만 하십시오. 말로 정한 것을 서로 다르게 기억하는 것이 가장 흔한 마찰입니다.',
    evidence: [c.tokens[0]],
  });
  sections.push({ id: 'friction', title: '마찰 지점과 대화법', sentences: frictionSentences });

  sections.push({
    id: 'roles',
    title: '역할 배치',
    note: '각 역할은 두 사람의 십신 구조를 비교해 강한 쪽에 배치했습니다.',
    sentences: c.roles.map((r) => ({ text: `${r.role}: ${r.fit} — ${r.why}`, evidence: r.evidence })),
  });

  sections.push({ id: 'contract', title: '계약·권한 유의점', sentences: c.contractNotes });

  const strengths: Sentence[] = [];
  const ta = topTenGods(a, 1)[0];
  const tb = topTenGods(b, 1)[0];
  if (ta) {
    strengths.push({
      text: `${nameA}의 강점은 ${ta.god}(${ta.count}자)입니다. ${TEN_GOD_BUSINESS[ta.god].strength}.`,
      evidence: [`A 십신 ${ta.god} ${ta.count}자`],
    });
  }
  if (tb) {
    strengths.push({
      text: `${nameB}의 강점은 ${tb.god}(${tb.count}자)입니다. ${TEN_GOD_BUSINESS[tb.god].strength}.`,
      evidence: [`B 십신 ${tb.god} ${tb.count}자`],
    });
  }
  sections.push({ id: 'people-strength', title: '서로의 강점', sentences: strengths });

  const pool: string[] = [...c.tokens];
  for (const t of TEN_GODS) pool.push(`A 십신 ${t} ${a.tenGodCount[t]}자`, `B 십신 ${t} ${b.tenGodCount[t]}자`);
  pool.push(`A 강약 ${a.strength.label}`, `B 강약 ${b.strength.label}`, `관계 ${c.grade}`);

  return {
    code: 'people',
    title: `${nameA} · ${nameB} 궁합`,
    subtitle: `동업·핵심 인재 진단 · ${c.grade}`,
    grade: c.grade,
    freeLines: [
      { text: `궁합 ${c.score}점(${c.grade}). ${c.headline}`, evidence: [c.tokens[0]] },
      ...(c.synergies[0] ? [{ text: c.synergies[0].text, evidence: c.synergies[0].evidence }] : []),
      ...(c.frictions[0] ? [{ text: c.frictions[0].text, evidence: c.frictions[0].evidence }] : []),
    ].slice(0, 3),
    sections,
    evidencePool: pool,
    payload: { compat: c, nameA, nameB, chartB: b },
    disclaimer: DISCLAIMER,
  };
}

/* ------------------------------------------------------------------ */
/* ③ 길일·월별 경영 흐름                                                */
/* ------------------------------------------------------------------ */

export interface LuckyPayload {
  event: EventProfile;
  best: LuckyDay[];
  avoid: LuckyDay[];
  months: MonthTheme[];
}

export function buildLuckyReport(
  facts: ChartFacts,
  eventKey: string,
  from: Date = new Date(),
): ProductReport<LuckyPayload> {
  const lucky = computeLuckyDays(facts, eventKey, { from, days: 90 });
  const months = computeMonthThemes(facts);
  const pool: string[] = [];

  const bestSentences: Sentence[] = lucky.best.map((d) => {
    pool.push(...d.tokens);
    return {
      text: `${d.date}(${d.weekday}) ${d.ganji}일 · 12신 ${d.officer}${d.isHwangdo ? ' · 황도' : ''} — ${d.reasons[0]?.text ?? ''}`,
      evidence: [d.tokens[0], d.tokens[1], ev.dayMaster(facts)],
    };
  });

  const avoidSentences: Sentence[] = lucky.avoid.map((d) => {
    pool.push(...d.tokens);
    return {
      text: `${d.date}(${d.weekday}) ${d.ganji}일 · 12신 ${d.officer} — ${d.cautions[0] ?? '대표 일간과의 관계가 좋지 않습니다.'}`,
      evidence: [d.tokens[0], d.tokens[1]],
    };
  });

  const monthSentences: Sentence[] = months.map((m) => {
    pool.push(...m.tokens);
    return {
      text: `${m.month}(${m.pillar}·${m.tenGod}) — ${m.title}. ${m.focus}. 할 일: ${m.action}`,
      evidence: m.evidence,
    };
  });

  const check: Sentence[] = [
    {
      text: `${lucky.event.label} 관련 결정은 추천일 1~2순위 안에서 날짜를 먼저 정하고, 남은 기간은 준비에 씁니다.`,
      evidence: [ev.seyun(facts), ev.dayMaster(facts)],
    },
    {
      text: `날짜를 고를 때 12신 선호(${lucky.event.prefer.join('·')})와 대표 일간의 합·충을 함께 봤습니다. ${lucky.event.note}`,
      evidence: [ev.dayMaster(facts)],
    },
  ];

  return {
    code: 'lucky',
    title: `${lucky.event.label} 길일 리포트`,
    subtitle: `향후 90일 후보 ${lucky.days.length}일 중 상위 5일`,
    freeLines: [bestSentences[0], bestSentences[1] ?? bestSentences[0], monthSentences[0]].filter(Boolean) as Sentence[],
    sections: [
      { id: 'best', title: '추천일 5', sentences: bestSentences },
      { id: 'avoid', title: '피할 날 3', sentences: avoidSentences },
      { id: 'months', title: '월별 경영 흐름', sentences: monthSentences },
      { id: 'check', title: '체크포인트', sentences: check },
    ],
    evidencePool: pool,
    payload: { event: lucky.event, best: lucky.best, avoid: lucky.avoid, months },
    disclaimer: DISCLAIMER,
  };
}

/* ------------------------------------------------------------------ */
/* ④ 브랜드                                                             */
/* ------------------------------------------------------------------ */

export interface BrandPayload {
  guide: BrandGuide;
  industry: IndustryProfile;
}

export function buildBrandReport(facts: ChartFacts, industryKey: string): ProductReport<BrandPayload> {
  const guide = computeBrandGuide(facts, industryKey);
  const fit = computeIndustryFit(facts, industryKey);
  const sections: Section[] = [];

  sections.push({
    id: 'direction',
    title: '방향',
    sentences: [
      {
        text: `원국의 용신 후보는 ${facts.yongsin.element}, 희신 후보는 ${facts.yongsin.helper}입니다. 브랜드 색은 이 두 기운을 축으로 잡고, 가장 많은 ${facts.elements.dominant}은 배경으로만 씁니다.`,
        evidence: [ev.yongsin(facts), ev.helper(facts), ev.dominant(facts)],
      },
      ...guide.tones.map((t) => ({ text: `${t.name}: ${t.note}`, evidence: t.evidence })),
    ],
  });

  sections.push({
    id: 'palette',
    title: '컬러 팔레트 3안',
    sentences: guide.palettes.map((p) => ({
      text: `${p.name} — ${p.note} (${p.colors.map((c) => `${c.role} ${c.hex}`).join(', ')})`,
      evidence: [ev.yongsin(facts), ev.helper(facts)],
    })),
  });

  sections.push({
    id: 'names',
    title: '상호 후보 10',
    note: '첫소리 오행(음령오행)까지 확인했습니다. 상표 등록 가능성은 판단하지 않습니다.',
    sentences: guide.names.map((n) => ({
      text: `${n.name} — ${n.meaning} (첫소리 ${n.initial || '-'} · ${n.element} · ${n.match})`,
      evidence: [ev.yongsin(facts), ev.helper(facts)],
    })),
  });

  const avoidEvidence = facts.elements.excess.includes(facts.elements.dominant)
    ? [ev.excess(facts, facts.elements.dominant), ev.dominant(facts)]
    : [ev.dominant(facts)];
  sections.push({
    id: 'avoid',
    title: '피할 표현',
    sentences: [
      {
        text: `쓰지 않을 표현: ${guide.avoid.join(', ')}. 이 단어들은 ${facts.elements.dominant} 과다 구조에서 특히 강하게 읽혀, 고객에게 압박으로 남습니다.`,
        evidence: avoidEvidence,
        quoted: true,
      },
      {
        text: '대신 쓸 문장: "결정에 필요한 근거를 정리합니다", "조건을 숫자로 확인합니다"처럼 무엇을 해 주는지로 말합니다.',
        evidence: [ev.yongsin(facts)],
      },
    ],
  });

  sections.push({
    id: 'apply',
    title: '적용 예시',
    sentences: guide.applications.map((a) => ({
      text: `${a.surface}: ${a.guide}`,
      evidence: [ev.yongsin(facts), ev.helper(facts)],
    })),
  });

  return {
    code: 'brand',
    title: '브랜드 톤·컬러·네이밍 가이드',
    subtitle: `${fit.industry.label} · 용신 ${facts.yongsin.element} 기반`,
    freeLines: [
      { text: `용신 ${facts.yongsin.element}·희신 ${facts.yongsin.helper}을 축으로 색을 잡습니다.`, evidence: [ev.yongsin(facts), ev.helper(facts)] },
      { text: `대표 팔레트: 주조 ${guide.palettes[0].colors[1].hex}, 보조 ${guide.palettes[0].colors[2].hex}, 강조 ${guide.palettes[0].colors[4].hex}.`, evidence: [ev.yongsin(facts)] },
      { text: `상호 후보: ${guide.names.slice(0, 3).map((n) => n.name).join(', ')}.`, evidence: [ev.yongsin(facts)] },
    ],
    sections,
    evidencePool: guide.tokens,
    payload: { guide, industry: fit.industry },
    disclaimer: DISCLAIMER,
  };
}

/* ------------------------------------------------------------------ */
/* 검증                                                                */
/* ------------------------------------------------------------------ */

export const BANNED_PHRASES = ['보장', '반드시', '100퍼센트', '100%', '확정', '지금 아니면 늦습니다', '불안한 당신', '대박', '월 300만 원'];

export interface ValidationProblem {
  report: string;
  where: string;
  problem: string;
}

/** report의 모든 문장이 (1) 근거를 갖고 (2) 실제 계산값을 인용하며 (3) 금지 표현이 없는지 확인 */
export function validateReport(report: ProductReport, chart: ChartFacts): ValidationProblem[] {
  const problems: ValidationProblem[] = [];
  const allowed = new Set([...chart.evidenceIndex, ...report.evidencePool]);
  const check = (sentences: Sentence[], where: string) => {
    for (const s of sentences) {
      if (!s.text?.trim()) problems.push({ report: report.code, where, problem: '빈 문장' });
      if (!s.evidence?.length) problems.push({ report: report.code, where, problem: `근거 없음: ${s.text}` });
      for (const e of s.evidence ?? []) {
        if (!allowed.has(e)) problems.push({ report: report.code, where, problem: `근거 토큰 미확인 "${e}" (문장: ${s.text.slice(0, 40)})` });
      }
      if (!s.quoted) {
        for (const b of BANNED_PHRASES) {
          if (s.text.includes(b)) problems.push({ report: report.code, where, problem: `금지 표현 "${b}": ${s.text.slice(0, 40)}` });
        }
      }
    }
  };
  check(report.freeLines, 'freeLines');
  for (const sec of report.sections) check(sec.sentences, sec.title);
  return problems;
}

export function allReportsFor(
  facts: ChartFacts,
  opts: { industryKey: string; eventKey: string; partner?: { chart: ChartFacts; name: string } },
): ProductReport[] {
  const reports: ProductReport[] = [
    buildBizReport(facts, opts.industryKey),
    buildLuckyReport(facts, opts.eventKey),
    buildBrandReport(facts, opts.industryKey),
  ];
  if (opts.partner) reports.splice(1, 0, buildPeopleReport(facts, opts.partner.chart, opts.partner.name));
  return reports;
}

export type { ChartFacts, EvidenceLine, FitGrade };
