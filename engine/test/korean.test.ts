import { describe, expect, it } from 'vitest';
import { hasFinalConsonant, josa, withJosa } from '../src/korean';

describe('한국어 조사', () => {
  it('받침 유무를 판단한다', () => {
    expect(hasFinalConsonant('금')).toBe(true);
    expect(hasFinalConsonant('화')).toBe(false);
    expect(hasFinalConsonant('병인')).toBe(true);
    expect(hasFinalConsonant('계유')).toBe(false);
    expect(hasFinalConsonant('7')).toBe(true); // 칠
    expect(hasFinalConsonant('2')).toBe(false); // 이
  });

  it('조사를 골라 붙인다', () => {
    expect(withJosa('금', '이/가')).toBe('금이');
    expect(withJosa('화', '이/가')).toBe('화가');
    expect(withJosa('토', '은/는')).toBe('토는');
    expect(withJosa('수', '을/를')).toBe('수를');
    expect(withJosa('목', '과/와')).toBe('목과');
    expect(withJosa('계', '과/와')).toBe('계와');
  });

  it('으로/로는 ㄹ 받침을 구분한다', () => {
    expect(josa('서울', '으로/로')).toBe('로');
    expect(josa('부산', '으로/로')).toBe('으로');
    expect(josa('제주', '으로/로')).toBe('로');
  });
});
