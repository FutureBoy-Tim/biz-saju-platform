import type { BirthInput } from '@engine';

export interface FormState {
  name: string;
  industry: string;
  birthDate: string;
  birthTime: string;
  timeUnknown: boolean;
  calendar: 'solar' | 'lunar';
  isLeap: boolean;
  gender: 'male' | 'female' | 'unknown';
  city: string;
  goal: string;
  trueSolarTime: boolean;
  equationOfTime: boolean;
  dayBoundary: 'jasi' | 'midnight';
}

export const CITIES: { name: string; longitude: number }[] = [
  { name: '서울', longitude: 126.978 },
  { name: '부산', longitude: 129.075 },
  { name: '대구', longitude: 128.601 },
  { name: '인천', longitude: 126.705 },
  { name: '광주', longitude: 126.852 },
  { name: '대전', longitude: 127.385 },
  { name: '울산', longitude: 129.311 },
  { name: '수원', longitude: 127.029 },
  { name: '춘천', longitude: 127.729 },
  { name: '제주', longitude: 126.532 },
];

export const DEFAULT_FORM: FormState = {
  name: '',
  industry: 'marketing',
  birthDate: '',
  birthTime: '',
  timeUnknown: false,
  calendar: 'solar',
  isLeap: false,
  gender: 'unknown',
  city: '서울',
  goal: '',
  trueSolarTime: true,
  equationOfTime: false,
  dayBoundary: 'jasi',
};

export const SAMPLE_FORM: FormState = {
  ...DEFAULT_FORM,
  name: '미래소년',
  industry: 'marketing',
  birthDate: '1973-03-21',
  birthTime: '10:20',
  gender: 'male',
};

export function toBirthInput(f: FormState): BirthInput {
  const city = CITIES.find((c) => c.name === f.city) ?? CITIES[0];
  return {
    name: f.name.trim() || undefined,
    birthDate: f.birthDate,
    birthTime: f.timeUnknown ? undefined : f.birthTime,
    timeUnknown: f.timeUnknown,
    calendar: f.calendar,
    isLeapMonth: f.calendar === 'lunar' ? f.isLeap : false,
    gender: f.gender,
    birthCity: city.name,
    longitude: city.longitude,
  };
}
