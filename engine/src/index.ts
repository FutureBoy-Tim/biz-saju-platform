/**
 * 미래소년 비즈니스 사주 — 계산·해석 엔진 공개 API
 *
 * 사용:
 *   import { computeChart, buildBizReport } from '@engine';
 *   const chart = computeChart({ ... }, {});
 *   const report = buildBizReport(chart, 'marketing');
 *
 * 규칙: 이 폴더는 LLM·네트워크를 호출하지 않는다. 모든 함수는 같은 입력에 같은 출력을 낸다.
 */

export * from './types';
export * from './constants';
export { computeChart, ENGINE_VERSION, sajuYearOf, sajuMonthTermOf, yearPillarOf, monthPillarOf, stemByCycle } from './chart';
export {
  tenGodOf,
  elementRelation,
  branchRelations,
  stemRelations,
  twelveStage,
  naYin,
  ganjiIndex,
  stemIndex,
  branchIndex,
  stemByIndex,
  branchByIndex,
} from './relations';
export { ev, tenGodGroups } from './evidence';
export { computeIndustryFit, gradeOf, INDUSTRY_OPTIONS, businessModelNotes } from './industry';
export { computeCompat } from './compat';
export { computeLuckyDays, dayGanzhi, officerOf, computeMonthThemes, yearHeadline } from './luckdays';
export type { LuckyDay, MonthTheme } from './luckdays';
export { computeBrandGuide, initialElementOf, initialOf, brandSearchLinks, brandHeadline } from './brand';
export {
  buildBizReport,
  buildPeopleReport,
  buildLuckyReport,
  buildBrandReport,
  buildLuckyReport as buildLucky,
  freeDiagnosis,
  validateReport,
  allReportsFor,
  BANNED_PHRASES,
  DISCLAIMER,
} from './interpret';
export type {
  ProductReport,
  ProductCode,
  Section,
  Sentence,
  ValidationProblem,
  BizPayload,
  PeoplePayload,
  LuckyPayload,
  BrandPayload,
} from './interpret';
