import { describe, expect, it } from 'vitest';
import { computeChart } from '../src/chart';
import {
  buildBizReport,
  buildBrandReport,
  buildLuckyReport,
  buildPeopleReport,
  freeDiagnosis,
  validateReport,
} from '../src/interpret';
import { computeLuckyDays, dayGanzhi } from '../src/luckdays';
import { computeCompat } from '../src/compat';
import type { BirthInput } from '../src/types';

const NOW = new Date('2026-11-30T03:00:00Z');

const people: { name: string; input: BirthInput }[] = [
  {
    name: 'A(대표, 1973)',
    input: {
      name: '미래소년', birthDate: '1973-03-21', birthTime: '10:20', timeUnknown: false,
      calendar: 'solar', isLeapMonth: false, gender: 'male', birthCity: '서울', longitude: 126.978,
    },
  },
  {
    name: 'B(1992, 시간 모름)',
    input: {
      name: '테스트상사', birthDate: '1992-10-24', timeUnknown: true,
      calendar: 'solar', isLeapMonth: false, gender: 'female', birthCity: '부산', longitude: 129.075,
    },
  },
  {
    name: 'C(음력 윤달)',
    input: {
      name: '윤달상회', birthDate: '2020-04-05', birthTime: '23:40', timeUnknown: false,
      calendar: 'lunar', isLeapMonth: true, gender: 'female', birthCity: '서울', longitude: 126.978,
    },
  },
  {
    name: 'D(1960 UTC+8:30)',
    input: {
      name: '옛날상사', birthDate: '1960-06-15', birthTime: '05:10', timeUnknown: false,
      calendar: 'solar', isLeapMonth: false, gender: 'male', birthCity: '대구', longitude: 128.6,
    },
  },
];

describe('리포트 근거 검증', () => {
  for (const p of people) {
    it(`${p.name} — 모든 상품 리포트의 문장에 실제 계산 근거가 붙는다`, () => {
      const chart = computeChart(p.input, { now: NOW });
      const industry = 'marketing';
      const event = 'open';
      const reports = [
        buildBizReport(chart, industry),
        buildLuckyReport(chart, event, NOW),
        buildBrandReport(chart, industry),
      ];
      for (const r of reports) {
        const problems = validateReport(r, chart);
        expect(problems, JSON.stringify(problems.slice(0, 5), null, 1)).toEqual([]);
        expect(r.sections.length).toBeGreaterThan(2);
        expect(r.freeLines.length).toBe(3);
      }
      const free = freeDiagnosis(chart);
      expect(free.length).toBe(3);
    });
  }

  it('사람 궁합 리포트도 검증을 통과한다', () => {
    const a = computeChart(people[0].input, { now: NOW });
    const b = computeChart(people[1].input, { now: NOW });
    const r = buildPeopleReport(a, b, '김동업');
    const problems = validateReport(r, a);
    expect(problems, JSON.stringify(problems.slice(0, 5), null, 1)).toEqual([]);
    expect(r.sections.map((s) => s.id)).toContain('roles');
  });

  it('리포트 문장에 미완성 조사 표기가 남지 않는다', () => {
    const chart = computeChart(people[0].input, { now: NOW });
    const reports = [buildBizReport(chart, 'food'), buildLuckyReport(chart, 'contract', NOW), buildBrandReport(chart, 'food')];
    for (const r of reports) {
      const sentences = [...r.freeLines, ...r.sections.flatMap((s) => s.sentences)];
      for (const s of sentences) {
        expect(s.text, s.text).not.toMatch(/이\(가\)|은\(는\)|을\(를\)|과\(와\)/);
      }
    }
  });

  it('모든 업종·행사 조합에서 리포트가 생성된다', () => {
    const chart = computeChart(people[0].input, { now: NOW });
    for (const ind of ['it_ai', 'marketing', 'food', 'beauty', 'commerce', 'consulting', 'education', 'manufacturing']) {
      const r = buildBizReport(chart, ind);
      expect(validateReport(r, chart)).toEqual([]);
    }
    for (const ev of ['open', 'contract', 'launch', 'campaign', 'move']) {
      const r = buildLuckyReport(chart, ev, NOW);
      expect(r.payload.best.length).toBe(5);
      expect(validateReport(r, chart)).toEqual([]);
    }
  });
});

describe('길일 엔진', () => {
  it('추천일은 5개, 피할 날은 3개이며 날짜가 겹치지 않는다', () => {
    const chart = computeChart(people[0].input, { now: NOW });
    const { best, avoid } = computeLuckyDays(chart, 'open', { from: NOW, days: 90 });
    expect(best.length).toBe(5);
    expect(avoid.length).toBe(3);
    const bestDates = new Set(best.map((b) => b.date));
    expect(bestDates.size).toBe(5);
  });

  it('개업 선호 12신 날은 그렇지 않은 날보다 점수가 높다', () => {
    const chart = computeChart(people[0].input, { now: NOW });
    const { days } = computeLuckyDays(chart, 'open', { from: NOW, days: 90 });
    const preferred = days.filter((d) => ['성', '개', '정', '만', '건'].includes(d.officer));
    const avoided = days.filter((d) => ['파', '폐', '위'].includes(d.officer));
    const avg = (xs: typeof days) => xs.reduce((a, b) => a + b.score, 0) / Math.max(1, xs.length);
    expect(avg(preferred)).toBeGreaterThan(avg(avoided));
  });

  it('일진은 60갑자를 하루씩 이어 간다', () => {
    const d1 = dayGanzhi(new Date(Date.UTC(2026, 10, 30)));
    const d2 = dayGanzhi(new Date(Date.UTC(2026, 11, 1)));
    expect(d1.ganji).toBe('무신');
    expect(d2.index).toBe((d1.index + 1) % 60);
  });

  it('음력 9·10·19·20·29·30일이 손없는 날로 표시된다', () => {
    const chart = computeChart(people[0].input, { now: NOW });
    const { days } = computeLuckyDays(chart, 'open', { from: NOW, days: 60 });
    const son = days.filter((d) => d.isSonEomneun);
    expect(son.length).toBeGreaterThan(0);
    expect(son.every((d) => /음력 (\d+)월 (9|10|19|20|29|30)일/.test(d.lunarLabel))).toBe(true);
  });
});

describe('궁합 엔진', () => {
  it('두 사주를 비교해 등급·역할·유의점을 낸다', () => {
    const a = computeChart(people[0].input, { now: NOW });
    const b = computeChart(people[1].input, { now: NOW });
    const c = computeCompat(a, b, '김동업');
    expect(c.score).toBeGreaterThan(0);
    expect(c.score).toBeLessThanOrEqual(98);
    expect(c.roles.length).toBe(4);
    expect(c.synergies.length + c.frictions.length).toBeGreaterThan(0);
    expect(c.contractNotes.length).toBeGreaterThan(0);
  });

  it('같은 사주끼리는 비화 관계로 계산된다', () => {
    const a = computeChart(people[0].input, { now: NOW });
    const b = computeChart(people[0].input, { now: NOW });
    const c = computeCompat(a, b, '동일');
    expect(c.tokens.some((t) => t.includes('같은 기운'))).toBe(true);
  });
});
