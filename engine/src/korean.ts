/**
 * 한국어 조사 처리 — 받침 유무로 조사를 고른다.
 * 리포트 문장이 "화이(가)"처럼 읽히지 않게 하려고 계산 결과를 문장에 넣을 때 사용한다.
 */

const DIGIT_FINAL: Record<string, boolean> = {
  '0': true, // 영
  '1': true, // 일 (ㄹ)
  '2': false, // 이
  '3': true, // 삼
  '4': false, // 사
  '5': false, // 오
  '6': true, // 육
  '7': true, // 칠
  '8': true, // 팔
  '9': false, // 구
};

/** 마지막 글자에 받침이 있는지. 판단할 수 없으면 null */
export function hasFinalConsonant(word: string): boolean | null {
  const text = word.trim();
  if (!text) return null;
  const ch = text.slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  if (/[0-9]/.test(ch)) return DIGIT_FINAL[ch] ?? null;
  if (/[a-zA-Z]/.test(ch)) return null;
  return null;
}

export type JosaPair = '이/가' | '은/는' | '을/를' | '과/와' | '으로/로';

/** 단어에 맞는 조사를 붙여 돌려준다. 판단할 수 없으면 첫 번째 형태 */
export function josa(word: string, pair: JosaPair): string {
  const final = hasFinalConsonant(word);
  const [withFinal, withoutFinal] = pair.split('/');
  if (pair === '으로/로') {
    if (final === null) return withoutFinal;
    if (!final) return withoutFinal;
    // ㄹ 받침은 '로'
    const ch = word.trim().slice(-1);
    const code = ch.charCodeAt(0);
    const jong = (code - 0xac00) % 28;
    return jong === 8 ? withoutFinal : withFinal;
  }
  if (final === null) return withFinal;
  return final ? withFinal : withoutFinal;
}

/** 단어 + 조사 */
export function withJosa(word: string, pair: JosaPair): string {
  return `${word}${josa(word, pair)}`;
}
