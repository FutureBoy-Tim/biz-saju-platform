/**
 * ② 동업자·핵심 인재·거래처 궁합
 *
 * 두 사람의 일간 관계, 일지 관계, 오행 보완도, 십신 구조를 대조해
 * 시너지·마찰·역할 배치를 낸다. "궁합 점수"는 관계의 성질을 정리한 참고값이다.
 */

import { tenGodGroups } from './evidence';
import { branchRelations, elementRelation, stemRelations } from './relations';
import type { ChartFacts, Element, EvidenceLine } from './types';

export interface CompatRole {
  role: string;
  fit: '강점' | '보통' | '보완';
  owner: '대표' | '상대' | '둘 다';
  why: string;
  evidence: string[];
}

export interface CompatResult {
  score: number;
  grade: '시너지 높음' | '안정적' | '조율 필요' | '주의';
  headline: string;
  synergies: EvidenceLine[];
  frictions: EvidenceLine[];
  roles: CompatRole[];
  contractNotes: EvidenceLine[];
  /** 이 상품에서만 쓰는 근거 토큰 (A = 대표, B = 상대) */
  tokens: string[];
}

const REL_LABEL: Record<string, string> = {
  비화: '같은 기운',
  '내가 생함': '대표가 상대를 생함',
  '나를 생함': '상대가 대표를 생함',
  '내가 극함': '대표가 상대를 극함',
  '나를 극함': '상대가 대표를 극함',
};

function pct(f: ChartFacts, e: Element): number {
  return f.elements.percent[e];
}

export function computeCompat(a: ChartFacts, b: ChartFacts, nameB = '상대'): CompatResult {
  const nameA = a.input.name?.trim() || '대표';
  const elA = a.dayMaster.element;
  const elB = b.dayMaster.element;
  const rel = elementRelation(elA, elB);

  const tokens: string[] = [];
  const add = (t: string) => {
    if (!tokens.includes(t)) tokens.push(t);
  };

  let score = 50;
  const synergies: EvidenceLine[] = [];
  const frictions: EvidenceLine[] = [];

  const relAB = `A 일간 ${a.dayMaster.stem}(${elA}) vs B 일간 ${b.dayMaster.stem}(${elB})`;
  add(relAB);
  add(`A 일간 ${a.dayMaster.stem}(${elA})`);
  add(`B 일간 ${b.dayMaster.stem}(${elB})`);
  add(`A 일지 ${a.pillars.day.branch}`);
  add(`B 일지 ${b.pillars.day.branch}`);
  add(`관계 ${REL_LABEL[rel]}`);

  // 1) 일간 관계
  if (rel === '내가 생함' || rel === '나를 생함') {
    score += 8;
    synergies.push({
      text: `일간 오행이 ${REL_LABEL[rel]} 관계입니다. 한쪽이 일을 만들고 다른 쪽이 그것을 키우는 구조가 자연스럽습니다.`,
      evidence: [relAB, `관계 ${REL_LABEL[rel]}`],
    });
  } else if (rel === '비화') {
    score += 4;
    synergies.push({
      text: `두 사람의 일간이 같은 ${elA} 기운입니다. 판단 속도와 기준이 비슷해 회의가 짧아집니다. 대신 다른 의견이 나오기 어려우니 검증할 사람을 한 명 둡니다.`,
      evidence: [relAB, `관계 ${REL_LABEL[rel]}`],
    });
  } else if (rel === '내가 극함') {
    score -= 3;
    frictions.push({
      text: `대표가 상대를 극하는 방향입니다. 대표가 기준을 세우고 상대가 따라오는 구도가 되기 쉬워, 상대의 판단을 존중할 자리를 미리 정해 두는 편이 낫습니다.`,
      evidence: [relAB, `관계 ${REL_LABEL[rel]}`],
    });
  } else {
    score -= 8;
    frictions.push({
      text: `상대가 대표를 극하는 방향입니다. 긴장이 성과를 만들기도 하지만, 결정권이 흔들리면 소모가 커집니다. 의사결정 우선순위를 먼저 합의하십시오.`,
      evidence: [relAB, `관계 ${REL_LABEL[rel]}`],
    });
  }

  // 2) 천간 합·충
  const srels = stemRelations(a.dayMaster.stem, b.dayMaster.stem);
  for (const r of srels) {
    add(`A·B 천간 ${r.label}`);
    if (r.type === '합') {
      score += 12;
      synergies.push({
        text: `두 사람의 일간이 ${r.label}합니다. 함께 있을 때 서로의 부족한 부분을 채우는 조합입니다.`,
        evidence: [relAB, `A·B 천간 ${r.label}`],
      });
    } else {
      score -= 12;
      frictions.push({
        text: `두 사람의 일간이 ${r.label}합니다. 같은 자리에서 오래 부딪히면 감정이 남기 쉬우니, 역할을 물리적으로 분리하는 편이 낫습니다.`,
        evidence: [relAB, `A·B 천간 ${r.label}`],
      });
    }
  }

  // 3) 일지 관계
  const brels = branchRelations(a.pillars.day.branch, b.pillars.day.branch);
  for (const r of brels) {
    add(`A·B 지지 ${r.label}`);
    score += r.weight * 1.6;
    if (r.weight > 0) {
      synergies.push({
        text: `일지가 ${r.label} 관계입니다. 일하는 리듬과 생활 패턴이 맞아, 함께 움직일 때 피로가 덜합니다.`,
        evidence: [`A 일지 ${a.pillars.day.branch}`, `B 일지 ${b.pillars.day.branch}`, `A·B 지지 ${r.label}`],
      });
    } else {
      frictions.push({
        text: `일지가 ${r.label} 관계입니다. 가까이 있을수록 사소한 방식 차이가 쌓입니다. 업무 채널과 보고 주기를 문서로 정해 두십시오.`,
        evidence: [`A 일지 ${a.pillars.day.branch}`, `B 일지 ${b.pillars.day.branch}`, `A·B 지지 ${r.label}`],
      });
    }
  }

  // 4) 오행 보완도
  const elements: Element[] = ['목', '화', '토', '금', '수'];
  const complements: Element[] = [];
  for (const e of elements) {
    if (pct(a, e) <= 12 && pct(b, e) >= 25) complements.push(e);
    if (pct(b, e) <= 12 && pct(a, e) >= 25) complements.push(e);
  }
  const uniq = [...new Set(complements)];
  if (uniq.length) {
    score += Math.min(12, uniq.length * 4);
    for (const e of uniq) add(`보완 오행 ${e}`);
    synergies.push({
      text: `서로에게 없는 오행을 채워 줍니다(${uniq.join('·')}). 한 사람이 막히는 지점을 다른 사람이 자연스럽게 넘깁니다.`,
      evidence: uniq.map((e) => `보완 오행 ${e}`),
    });
  } else {
    frictions.push({
      text: `오행 보완이 크지 않습니다. 둘 다 비슷한 강점을 쓰기 쉬우니, 약한 영역은 사람을 채용하거나 외주로 메우는 편이 낫습니다.`,
      evidence: [`A 일간 ${a.dayMaster.stem}(${elA})`, `B 일간 ${b.dayMaster.stem}(${elB})`],
    });
  }

  // 5) 역할 배치
  const gA = tenGodGroups(a);
  const gB = tenGodGroups(b);
  const roleDefs: { role: string; label: string; calc: (g: typeof gA) => number }[] = [
    { role: '영업·BD', label: '식상·재성', calc: (g) => g.siksang * 1.0 + g.jaeseong * 1.3 + g.bigyeop * 0.6 },
    { role: '운영·현장', label: '관성·비겁', calc: (g) => g.gwanseong * 1.2 + g.bigyeop * 0.8 + g.jaeseong * 0.4 },
    { role: '재무·가격', label: '재성·인성', calc: (g) => g.jaeseong * 1.4 + g.inseong * 0.5 },
    { role: '기획·제작', label: '식상·인성', calc: (g) => g.siksang * 1.3 + g.inseong * 0.9 },
  ];
  const roles: CompatRole[] = roleDefs.map((d) => {
    const va = d.calc(gA);
    const vb = d.calc(gB);
    const owner: CompatRole['owner'] = Math.abs(va - vb) < 0.8 ? '둘 다' : va > vb ? '대표' : '상대';
    const strong = Math.max(va, vb);
    const fit: CompatRole['fit'] = strong >= 4.5 ? '강점' : strong >= 2.5 ? '보통' : '보완';
    const who = owner === '대표' ? nameA : owner === '상대' ? nameB : '두 사람';
    const why =
      fit === '강점'
        ? `${who}의 ${d.label} 기운이 두 사람 중 가장 두텁습니다(${strong.toFixed(1)}).`
        : fit === '보통'
          ? `${who}가 맡으면 무난합니다(${strong.toFixed(1)}). 대표가 직접 챙길 항목을 따로 정해 두십시오.`
          : `두 사람 모두 ${d.label} 기운이 얇습니다(${strong.toFixed(1)}). 사람을 두거나 외주로 보완하는 편이 낫습니다.`;
    return {
      role: d.role,
      fit,
      owner,
      why,
      evidence: [
        `A 십신 식상 ${gA.siksang} 재성 ${gA.jaeseong} 관성 ${gA.gwanseong} 인성 ${gA.inseong}`,
        `B 십신 식상 ${gB.siksang} 재성 ${gB.jaeseong} 관성 ${gB.gwanseong} 인성 ${gB.inseong}`,
      ],
    };
  });
  for (const r of roles) for (const e of r.evidence) add(e);

  // 6) 계약 유의점
  const contractNotes: EvidenceLine[] = [];
  const hasClash = brels.some((r) => r.type === '충') || srels.some((r) => r.type === '충');
  const hasPunish = brels.some((r) => r.type === '형' || r.type === '파');
  if (hasClash) {
    contractNotes.push({
      text: '충이 있는 조합입니다. 지분·권한·퇴출 조건을 처음부터 숫자로 적어 두십시오. 감정이 아니라 문서가 기준이 되어야 오래 갑니다.',
      evidence: [`A 일간 ${a.dayMaster.stem}(${elA})`, `B 일간 ${b.dayMaster.stem}(${elB})`],
    });
  }
  if (hasPunish) {
    contractNotes.push({
      text: '형·파가 있는 조합입니다. 업무 경계(누가 무엇을 승인하는가)를 표로 만들어 공유하십시오. 작은 침범이 쌓이면 관계가 먼저 상합니다.',
      evidence: [`A 일지 ${a.pillars.day.branch}`, `B 일지 ${b.pillars.day.branch}`],
    });
  }
  if (a.strength.label === '신강' && b.strength.label === '신강') {
    contractNotes.push({
      text: '두 사람 모두 신강 구조입니다. 결정권을 한 사람에게 몰아주되, 다른 사람에게는 거부권 항목(예: 3천만 원 이상 지출)을 주는 방식이 안전합니다.',
      evidence: [`A 강약 ${a.strength.label}`, `B 강약 ${b.strength.label}`],
    });
  }
  if (contractNotes.length === 0) {
    contractNotes.push({
      text: '구조적 마찰이 큰 조합은 아닙니다. 다만 역할 기술서를 분기마다 갱신해, 기대가 조용히 어긋나는 일을 막으십시오.',
      evidence: [`A 강약 ${a.strength.label}`, `B 강약 ${b.strength.label}`],
    });
  }
  for (const t of [`A 강약 ${a.strength.label}`, `B 강약 ${b.strength.label}`]) add(t);

  score = Math.max(10, Math.min(98, Math.round(score)));
  const grade: CompatResult['grade'] = score >= 78 ? '시너지 높음' : score >= 62 ? '안정적' : score >= 45 ? '조율 필요' : '주의';

  const headline =
    grade === '시너지 높음'
      ? `${nameA}와 ${nameB}는 서로의 빈 곳을 채우는 조합입니다. 역할만 분명하면 속도가 붙습니다.`
      : grade === '안정적'
        ? `${nameA}와 ${nameB}는 무리 없이 굴러가는 조합입니다. 결정 규칙을 정해 두면 오래 갑니다.`
        : grade === '조율 필요'
          ? `${nameA}와 ${nameB}는 방식 차이가 큰 조합입니다. 역할과 보고 체계를 먼저 정해야 힘이 납니다.`
          : `${nameA}와 ${nameB}는 마찰이 구조에 남는 조합입니다. 권한과 손익을 문서로 고정하지 않으면 관계가 먼저 상합니다.`;

  return { score, grade, headline, synergies, frictions, roles, contractNotes, tokens };
}
