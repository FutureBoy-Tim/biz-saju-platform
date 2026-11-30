import { describe, expect, it } from 'vitest';
import { computeChart } from '../src/chart';
import type { BirthInput } from '../src/types';

const base: BirthInput = {
  birthDate: '1992-10-24',
  birthTime: '05:30',
  timeUnknown: false,
  calendar: 'solar',
  isLeapMonth: false,
  gender: 'male',
  birthCity: '서울',
  longitude: 126.978,
};

describe('원국 계산', () => {
  it('문서 예시(1992-10-24 05:30, 보정 없음)와 일치한다', () => {
    const chart = computeChart(base, { trueSolarTime: false, now: new Date('2026-11-30T03:00:00Z') });
    expect(chart.pillars.year.ganji).toBe('임신');
    expect(chart.pillars.month.ganji).toBe('경술');
    expect(chart.pillars.day.ganji).toBe('계유');
    expect(chart.pillars.hour?.ganji).toBe('을묘');
  });

  it('진태양시 보정으로 서울은 약 -32분, 시주가 바뀔 수 있다', () => {
    const chart = computeChart(base, { trueSolarTime: true, now: new Date('2026-11-30T03:00:00Z') });
    expect(chart.options.correctionMinutes).toBeLessThan(-31);
    expect(chart.options.correctionMinutes).toBeGreaterThan(-33);
    // 05:30 - 32분 = 04:57 → 인시
    expect(chart.pillars.hour?.ganji).toBe('갑인');
    expect(chart.adjustedDateTime).toBe('1992-10-24 04:57');
  });

  it('음력 입력은 양력으로 변환해 같은 결과를 낸다', () => {
    const solar = computeChart(base, { trueSolarTime: false });
    const lunar = computeChart(
      { ...base, calendar: 'lunar', isLeapMonth: false, birthDate: '1992-09-29' },
      { trueSolarTime: false },
    );
    expect(lunar.solarDate).toBe('1992-10-24');
    expect(lunar.pillars.day.ganji).toBe(solar.pillars.day.ganji);
  });

  it('시간 모름은 시주 없이 6자로 계산한다', () => {
    const chart = computeChart({ ...base, timeUnknown: true }, {});
    expect(chart.pillars.hour).toBeNull();
    expect(chart.warnings.some((w) => w.code === 'time-unknown')).toBe(true);
  });

  it('입춘 절입 전후로 연주가 바뀐다 (2024-02-04 17:27 KST)', () => {
    const before = computeChart({ ...base, birthDate: '2024-02-04', birthTime: '16:00' }, { trueSolarTime: false });
    const after = computeChart({ ...base, birthDate: '2024-02-04', birthTime: '19:00' }, { trueSolarTime: false });
    expect(before.pillars.year.ganji).toBe('계묘');
    expect(after.pillars.year.ganji).toBe('갑진');
  });

  it('야자시설과 조자시설은 23시 30분의 일주가 다르다', () => {
    const jasi = computeChart(
      { ...base, birthDate: '2024-03-10', birthTime: '23:30' },
      { trueSolarTime: false, dayBoundary: 'jasi' },
    );
    const midnight = computeChart(
      { ...base, birthDate: '2024-03-10', birthTime: '23:30' },
      { trueSolarTime: false, dayBoundary: 'midnight' },
    );
    expect(jasi.pillars.day.ganji).not.toBe(midnight.pillars.day.ganji);
    expect(midnight.pillars.day.ganji).toBe('계유');
  });

  it('오행 백분율 합계는 100이다', () => {
    const chart = computeChart(base, {});
    const sum = Object.values(chart.elements.percent).reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 100)).toBeLessThan(0.5);
  });

  it('십신·12운성·납음이 채워진다', () => {
    const chart = computeChart(base, { trueSolarTime: false });
    expect(chart.pillars.day.tenGod).toBe('일간');
    expect(chart.pillars.year.branchTenGod).toMatch(/비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인/);
    expect(chart.pillars.day.twelveStage).toBeTruthy();
    expect(chart.pillars.day.naYin).toBeTruthy();
  });

  it('대운은 성별을 받으면 계산되고, 없으면 경고를 남긴다', () => {
    const withGender = computeChart(base, {});
    expect(withGender.daeun?.list.length).toBeGreaterThan(5);
    expect(withGender.daeun?.list[0].startAge).toBeGreaterThan(0);
    const noGender = computeChart({ ...base, gender: 'unknown' }, {});
    expect(noGender.daeun).toBeNull();
  });

  it('월운은 이번 달부터 6개월을 만든다', () => {
    const chart = computeChart(base, { now: new Date('2026-11-30T03:00:00Z') });
    expect(chart.wolun[0].month).toBe('2026-11');
    expect(chart.wolun.length).toBe(6);
    expect(chart.wolun[0].pillar).toBe('기해');
  });

  it('세운은 절기 기준 연도를 쓴다', () => {
    const chart = computeChart(base, { now: new Date('2026-11-30T03:00:00Z') });
    expect(chart.seyun.year).toBe(2026);
    expect(chart.seyun.pillar).toBe('병오');
  });
});
