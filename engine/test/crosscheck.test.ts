import { describe, expect, it } from 'vitest';
import { Solar } from 'lunar-typescript';
import { computeChart } from '../src/chart';
import { dayGanzhi } from '../src/luckdays';
import type { BirthInput } from '../src/types';

/**
 * 교차 검증 — 두 개의 독립 구현으로 같은 답이 나오는지 확인한다.
 * A: manseryeok 2.0 (KASI 절기·음력, 제품 엔진)
 * B: lunar-typescript 1.8 (중국 6tail 구현)
 *
 * 비교는 절입 경계에서 먼 날짜(매월 15일 정오)로 한정한다. 두 라이브러리의 절입 시각
 * 기준 시간대가 달라 경계 ±1시간 안에서는 답이 갈릴 수 있기 때문이다(제품은 ±6시간 경고).
 */

function chartAt(y: number, m: number, d: number, h: number): BirthInput {
  return {
    birthDate: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    birthTime: `${String(h).padStart(2, '0')}:00`,
    timeUnknown: false,
    calendar: 'solar',
    isLeapMonth: false,
    gender: 'male',
    birthCity: '서울',
    longitude: 126.978,
  };
}

describe('교차 검증: manseryeok vs lunar-typescript', () => {
  it('매월 15일 정오의 연·월·일·시주가 1950~2030년 전 구간에서 일치한다', () => {
    const mismatches: string[] = [];
    let checked = 0;
    for (let y = 1950; y <= 2030; y++) {
      for (let m = 1; m <= 12; m++) {
        const chart = computeChart(chartAt(y, m, 15, 12), { trueSolarTime: false, dayBoundary: 'midnight' });
        const ec = Solar.fromYmdHms(y, m, 15, 12, 0, 0).getLunar().getEightChar();
        const expected = { year: ec.getYear(), month: ec.getMonth(), day: ec.getDay(), hour: ec.getTime() };
        const actual = {
          year: chart.pillars.year.ganjiHanja,
          month: chart.pillars.month.ganjiHanja,
          day: chart.pillars.day.ganjiHanja,
          hour: chart.pillars.hour?.ganjiHanja,
        };
        checked++;
        if (JSON.stringify(expected) !== JSON.stringify(actual)) {
          mismatches.push(`${y}-${m}-15 ${JSON.stringify(actual)} vs ${JSON.stringify(expected)}`);
        }
      }
    }
    expect(checked).toBe(81 * 12);
    expect(mismatches.slice(0, 5)).toEqual([]);
  });

  it('일진 60갑자 함수가 라이브러리 일주와 365일 연속 일치한다', () => {
    const start = Date.UTC(2026, 0, 1);
    for (let i = 0; i < 365; i++) {
      const d = new Date(start + i * 86400000);
      const fast = dayGanzhi(d);
      const lib = computeChart(chartAt(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 12), {
        trueSolarTime: false,
        dayBoundary: 'midnight',
      });
      if (fast.ganji !== lib.pillars.day.ganji) {
        throw new Error(`${fast.ganji} != ${lib.pillars.day.ganji} at ${d.toISOString()}`);
      }
    }
    expect(true).toBe(true);
  });

  it('음력 윤달 변환이 두 구현에서 같다', () => {
    // 2020년 음력 윤4월 5일
    const chart = computeChart(
      {
        birthDate: '2020-04-05',
        birthTime: '12:00',
        timeUnknown: false,
        calendar: 'lunar',
        isLeapMonth: true,
        gender: 'female',
        longitude: 126.978,
      },
      { trueSolarTime: false },
    );
    const expected = Solar.fromYmd(2020, 5, 27).getLunar().getEightChar();
    expect(chart.solarDate).toBe('2020-05-27');
    expect(chart.pillars.day.ganjiHanja).toBe(expected.getDay());
  });
});
