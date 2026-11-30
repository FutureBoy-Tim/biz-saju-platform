/**
 * ④ 브랜드 톤·컬러·네이밍 가이드
 *
 * 원국의 용신·희신·과다 오행과 업종 관례를 대조해 팔레트 3안, 톤 키워드, 상호 후보 10개를 만든다.
 * 상표 등록 가능성은 판단하지 않는다(검색 링크만 제공).
 */

import {
  CHOSEONG,
  ELEMENT_AVOID_PHRASES,
  ELEMENT_NAME_ROOTS,
  ELEMENT_PALETTE,
  industryByKey,
  INITIAL_SOUND_ELEMENT,
} from './constants';
import { ev } from './evidence';
import type { ChartFacts, Element, EvidenceLine } from './types';

export interface PaletteColor {
  hex: string;
  role: string;
  label: string;
}

export interface Palette {
  name: string;
  note: string;
  colors: PaletteColor[];
}

export interface BrandName {
  name: string;
  meaning: string;
  initial: string;
  element: Element;
  match: string;
  tokens: string[];
}

export interface BrandGuide {
  element: Element;
  helper: Element;
  palettes: Palette[];
  tones: { name: string; keywords: string[]; note: string; evidence: string[] }[];
  names: BrandName[];
  avoid: string[];
  applications: { surface: string; guide: string }[];
  tokens: string[];
}

/** 한글 첫 글자의 초성 */
export function initialOf(word: string): string {
  const ch = word.trim().charAt(0);
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return '';
  return CHOSEONG[Math.floor((code - 0xac00) / 588)] ?? '';
}

export function initialElementOf(word: string): Element | null {
  const ini = initialOf(word);
  return ini ? INITIAL_SOUND_ELEMENT[ini] ?? null : null;
}

export function computeBrandGuide(facts: ChartFacts, industryKey: string): BrandGuide {
  const industry = industryByKey(industryKey);
  const element = facts.yongsin.element;
  const helper = facts.yongsin.helper;
  const ePal = ELEMENT_PALETTE[element];
  const hPal = ELEMENT_PALETTE[helper];
  const tokens: string[] = [ev.yongsin(facts), ev.helper(facts), ev.dominant(facts)];
  for (const e of facts.elements.deficient) tokens.push(ev.deficient(facts, e));

  const palettes: Palette[] = [
    {
      name: `1안 · 용신 ${element} 중심`,
      note: `원국이 필요로 하는 ${element} 기운을 브랜드의 주조색으로 씁니다. 신뢰를 쌓는 단계의 사업에 맞습니다.`,
      colors: [
        { hex: '#0E1116', role: '배경', label: '잉크 블랙' },
        { hex: ePal.base, role: '주조', label: `${element} 딥` },
        { hex: ePal.mid, role: '보조', label: `${element} 미드` },
        { hex: ePal.light, role: '배경 보조', label: `${element} 라이트` },
        { hex: '#C9A961', role: '강조', label: '시그널 골드' },
      ],
    },
    {
      name: `2안 · 희신 ${helper} 보조`,
      note: `${element}를 주조로 두고 ${helper}를 보조로 얹습니다. 서비스·관계 중심 업종에서 부드럽게 읽힙니다.`,
      colors: [
        { hex: '#12151C', role: '배경', label: '딥 그레이' },
        { hex: ePal.base, role: '주조', label: `${element} 딥` },
        { hex: hPal.mid, role: '보조', label: `${helper} 미드` },
        { hex: hPal.light, role: '배경 보조', label: `${helper} 라이트` },
        { hex: '#E8E2D4', role: '텍스트', label: '오프 화이트' },
      ],
    },
    {
      name: '3안 · 프리미엄 중립',
      note: '색을 줄이고 여백과 타이포로 신뢰를 만드는 안입니다. B2B·전문직·고단가 상품에 맞습니다.',
      colors: [
        { hex: '#0B0E13', role: '배경', label: '니어 블랙' },
        { hex: '#1C2128', role: '주조', label: '차콜' },
        { hex: '#8C96A0', role: '보조', label: '스틸 그레이' },
        { hex: '#C9A961', role: '강조', label: '시그널 골드' },
        { hex: '#F2F1ED', role: '텍스트', label: '본 화이트' },
      ],
    },
  ];

  const tones = [
    {
      name: `기본 톤 · ${ePal.tone[0]} ${ePal.tone[1]}`,
      keywords: [...ePal.tone],
      note: `${element} 기운의 기본 결입니다. ${ePal.material}을 기준으로 잡으면 화면과 실물이 따로 놀지 않습니다.`,
      evidence: [ev.yongsin(facts)],
    },
    {
      name: `업종 톤 · ${industry.traits[0]} ${industry.traits[1]}`,
      keywords: [industry.traits[0], industry.traits[1], ...ePal.tone.slice(0, 2)],
      note: `${industry.label}에서 고객이 먼저 확인하는 것은 ${industry.traits.join('·')}입니다. 이 결을 카피보다 화면 구성으로 보여 주십시오.`,
      evidence: [ev.element(facts, industry.elements[0])],
    },
    {
      name: `차별 톤 · ${helper}의 결`,
      keywords: [...ELEMENT_PALETTE[helper].tone.slice(0, 3)],
      note: `경쟁사가 쓰지 않는 ${helper}의 결을 한 군데(예: 강조색, 사진 톤)에만 넣습니다. 전체를 바꾸지 않아도 기억에 남습니다.`,
      evidence: [ev.helper(facts)],
    },
  ];

  const roots = [...ELEMENT_NAME_ROOTS[element].slice(0, 5), ...ELEMENT_NAME_ROOTS[helper].slice(0, 5)];
  const suffixes = industry.nameSuffixes;
  const names: BrandName[] = roots.map((root, i) => {
    const useSuffix = i >= 5;
    const suffix = suffixes[i % suffixes.length];
    const candidate = useSuffix ? `${root}${suffix}` : root;
    const name = candidate.length > 7 ? root : candidate;
    const el = initialElementOf(name) ?? element;
    const match = el === element ? '용신 일치' : el === helper ? '희신 일치' : facts.elements.deficient.includes(el) ? '부족 보완' : '중립';
    const rootEl = i < 5 ? element : helper;
    return {
      name,
      meaning: `"${root}"는 ${rootEl} 기운의 ${ELEMENT_PALETTE[rootEl].tone[0]}을 담은 어근입니다. ${
        useSuffix ? `"${suffix}"를 붙여 ${industry.short}의 역할을 드러냅니다.` : '두 글자로 남겨 부르기 쉽고 검색에 유리합니다.'
      }`,
      initial: initialOf(name),
      element: el,
      match,
      tokens: [`이름 ${name}`, `이름 첫소리 오행 ${el}`],
    };
  });
  for (const n of names) tokens.push(...n.tokens);

  const avoid = [
    ...ELEMENT_AVOID_PHRASES[facts.elements.dominant],
    '지금 아니면 늦습니다',
    '반드시 성공',
  ];

  const applications = [
    { surface: '간판·외부 사인', guide: `${palettes[0].colors[0].hex} 바탕에 ${palettes[0].colors[1].hex} 로고, ${palettes[0].colors[4].hex}는 최소 면적. 야간 조명은 ${element === '화' ? '따뜻한 3000K' : element === '수' ? '차가운 4000K' : '중성 3500K'} 이하로 맞춥니다.` },
    { surface: '메뉴판·가격표', guide: `가격 숫자만 ${palettes[0].colors[4].hex}로 강조하고, 나머지는 ${palettes[0].colors[3].hex} 바탕에 잉크색 텍스트. 항목 수는 12개 이하로 줄입니다.` },
    { surface: '프로필·썸네일', guide: `로고는 ${palettes[0].colors[0].hex} 위에 ${palettes[0].colors[4].hex} 단색으로. 사진은 배경을 어둡게 누르고 인물 조명만 남깁니다.` },
    { surface: '명함·제안서', guide: `본문은 ${palettes[0].colors[4].hex} 14~15px, 제목 23~27px. 강조는 한 페이지에 한 번만 씁니다.` },
  ];

  return { element, helper, palettes, tones, names, avoid, applications, tokens };
}

/** 상호 검색 링크 (등록 가능성 판단 아님) */
export function brandSearchLinks(name: string): { label: string; url: string }[] {
  const q = encodeURIComponent(name);
  return [
    { label: '키프리스 상표 검색', url: `https://www.kipris.or.kr/khome/search/searchResult.do?query=${q}` },
    { label: '도메인 확인', url: `https://www.gabia.com/domain/search?q=${q}` },
    { label: '네이버 검색', url: `https://search.naver.com/search.naver?query=${q}` },
  ];
}

/** 브랜드 가이드 요약 문장 */
export function brandHeadline(facts: ChartFacts): EvidenceLine {
  return {
    text: `원국의 용신 후보는 ${facts.yongsin.element}, 희신 후보는 ${facts.yongsin.helper}입니다. 브랜드 색은 이 두 기운을 축으로 잡고, 가장 많은 ${facts.elements.dominant}은 배경으로만 씁니다.`,
    evidence: [ev.yongsin(facts), ev.helper(facts), ev.dominant(facts)],
  };
}
