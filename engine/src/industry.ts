/**
 * ① 대표 사주 + 업종·사업모델 궁합
 *
 * 업종의 오행 성격과 원국의 용신·부족 오행·과다 오행·일간 관계를 대조해 점수를 낸다.
 * 점수는 "적성 판정"이 아니라 "어디에 힘을 실을지 정하는 참고값"이다.
 */

import { INDUSTRIES, industryByKey, type IndustryProfile } from './constants';
import { ev } from './evidence';
import { elementRelation } from './relations';
import { withJosa } from './korean';
import type { ChartFacts, EvidenceLine } from './types';

export type FitGrade = '적합' | '양호' | '보통' | '주의';

export interface IndustryFit {
  industry: IndustryProfile;
  score: number;
  grade: FitGrade;
  reasons: EvidenceLine[];
  cautions: EvidenceLine[];
}

export function gradeOf(score: number): FitGrade {
  if (score >= 80) return '적합';
  if (score >= 65) return '양호';
  if (score >= 50) return '보통';
  return '주의';
}

export function computeIndustryFit(facts: ChartFacts, industryKey: string): IndustryFit {
  const industry = industryByKey(industryKey);
  const [primary, secondary] = industry.elements;
  const yong = facts.yongsin.element;
  const helper = facts.yongsin.helper;
  const dayEl = facts.dayMaster.element;

  let score = 50;
  const reasons: EvidenceLine[] = [];
  const cautions: EvidenceLine[] = [];

  // 1) 용신·희신과의 일치
  if (primary === yong) {
    score += 14;
    reasons.push({
      text: `업종의 중심 오행이 ${primary}이고, 원국의 용신 후보도 ${yong}입니다. 이 업종에서 쓰는 에너지가 원국이 필요로 하는 방향과 겹칩니다.`,
      evidence: [ev.yongsin(facts), ev.element(facts, primary), ev.dayMaster(facts)],
    });
  } else if (secondary === yong) {
    score += 8;
    reasons.push({
      text: `업종의 보조 오행이 ${secondary}로 용신 후보 ${yong}과 맞닿아 있습니다. 중심보다 주변 기능에서 강점이 나옵니다.`,
      evidence: [ev.yongsin(facts), ev.element(facts, secondary)],
    });
  }
  if (primary === helper) score += 8;
  if (secondary === helper && secondary !== yong) score += 4;

  // 2) 부족 오행 보완
  if (facts.elements.deficient.includes(primary)) {
    score += 8;
    reasons.push({
      text: `원국에서 ${withJosa(primary, '이/가')} 12% 이하로 얇습니다. 이 업종은 그 얇은 오행을 실제 일로 채우는 구조라, 일할수록 균형이 잡힙니다.`,
      evidence: [ev.deficient(facts, primary), ev.element(facts, primary)],
    });
  }
  if (facts.elements.deficient.includes(secondary) && secondary !== primary) score += 4;

  // 3) 과다 오행 중복
  if (facts.elements.excess.includes(primary)) {
    score -= 10;
    cautions.push({
      text: `업종의 중심 오행 ${withJosa(primary, '이/가')} 원국에서 이미 30% 이상입니다. 같은 기운을 더 쓰는 일은 과열되기 쉬우니, 이 업종을 한다면 ${helper} 계열 기능을 반드시 옆에 둡니다.`,
      evidence: [ev.excess(facts, primary), ev.element(facts, primary), ev.helper(facts)],
    });
  }
  if (facts.elements.excess.includes(secondary) && secondary !== primary) score -= 5;

  // 4) 일간과 업종 오행의 관계
  const rel = elementRelation(dayEl, primary);
  if (rel === '내가 생함') {
    score += 6;
    reasons.push({
      text: `일간 ${withJosa(dayEl, '이/가')} 업종의 ${withJosa(primary, '을/를')} 생하는 방향입니다. 만들고 내보내는 일이 체력 대비 효율이 나는 구조입니다.`,
      evidence: [ev.dayMaster(facts), ev.element(facts, primary)],
    });
  } else if (rel === '나를 생함') {
    score += 5;
    reasons.push({
      text: `업종의 ${withJosa(primary, '이/가')} 일간 ${withJosa(dayEl, '을/를')} 생해 줍니다. 일이 나를 지지해 주는 방향이라 오래 버티기 좋습니다.`,
      evidence: [ev.dayMaster(facts), ev.element(facts, primary)],
    });
  } else if (rel === '나를 극함') {
    score -= 6;
    cautions.push({
      text: `업종의 ${withJosa(primary, '이/가')} 일간 ${withJosa(dayEl, '을/를')} 극하는 방향입니다. 성과는 나도 소모가 큰 구조이니, 운영 인력을 먼저 두고 대표는 판단에 집중하는 편이 낫습니다.`,
      evidence: [ev.dayMaster(facts), ev.element(facts, primary)],
    });
  }

  // 5) 대운·세운 보정
  if (facts.daeun && facts.daeun.current.element === primary) {
    score += 4;
    reasons.push({
      text: `현재 대운 ${facts.daeun.current.pillar}의 오행이 ${primary}입니다. 지금 이 업종에 힘을 싣는 시기와 대운이 겹칩니다.`,
      evidence: [ev.daeunNow(facts), ev.element(facts, primary)],
    });
  }
  if (facts.seyun.element === primary) {
    score += 3;
    reasons.push({
      text: `올해 세운 ${facts.seyun.pillar}의 오행도 ${primary}입니다. 올해 안에 이 업종 관련 결정을 미루지 않는 편이 낫습니다.`,
      evidence: [ev.seyun(facts), ev.seyunGod(facts)],
    });
  }

  score = Math.max(18, Math.min(96, Math.round(score)));

  // 최소 근거 확보
  if (reasons.length < 2) {
    reasons.push({
      text: `업종의 ${primary}·${secondary} 오행과 원국의 분포(가장 많은 ${facts.elements.dominant})를 견줘 보면, 이 업종은 ${facts.elements.dominant} 기운을 이미 가진 대표가 쓰기보다 ${helper} 기운을 보태는 방식으로 접근할 때 강점이 살아납니다.`,
      evidence: [ev.dominant(facts), ev.element(facts, facts.elements.dominant), ev.helper(facts)],
    });
  }
  if (cautions.length === 0) {
    cautions.push({
      text: `이 업종 자체에서 오는 큰 마찰은 없습니다. 다만 ${facts.strength.label} 구조에서는 결정을 혼자 들고 가기 쉬우니, 분기마다 숫자로 검증하는 자리를 고정해 두는 편이 낫습니다.`,
      evidence: [ev.strength(facts)],
    });
  }

  return { industry, score, grade: gradeOf(score), reasons, cautions };
}

/** 업종 목록 (UI 선택용) */
export const INDUSTRY_OPTIONS = INDUSTRIES.map((i) => ({ key: i.key, label: i.label, short: i.short, elements: i.elements }));

/** 사업모델 메모 — 업종 오행과 수익 구조의 관계 */
export function businessModelNotes(facts: ChartFacts, industryKey: string): EvidenceLine[] {
  const industry = industryByKey(industryKey);
  const [primary] = industry.elements;
  const notes: EvidenceLine[] = [
    {
      text: `${withJosa(industry.label, '은/는')} ${primary} 기운의 업종입니다. 수익 구조를 ${withJosa(primary, '이/가')} 잘 도는 형태 — ${
        primary === '금' ? '정해진 단가와 반복 계약' :
        primary === '수' ? '거래 횟수와 회전' :
        primary === '목' ? '성장하는 고객 수' :
        primary === '화' ? '도달과 확산' : '현장 밀도와 재방문'
      } — 로 설계할 때 마찰이 적습니다.`,
      evidence: [ev.element(facts, primary)],
    },
    {
      text: `반대로 ${facts.yongsin.element} 기운을 수익의 한 축으로 두면 판단이 편해집니다. ${facts.yongsin.element === '금' ? '가격표를 명확히' : facts.yongsin.element === '수' ? '현금 흐름을 주 단위로' : facts.yongsin.element === '목' ? '신규 고객 유입을' : facts.yongsin.element === '화' ? '알리는 일을' : '현장 운영을'} 먼저 숫자로 잡아 두십시오.`,
      evidence: [ev.yongsin(facts)],
    },
  ];
  return notes;
}
