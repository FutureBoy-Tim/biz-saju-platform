import { useState } from 'react';
import { INDUSTRY_OPTIONS, GOAL_OPTIONS } from '@engine';
import { CITIES, type FormState } from '../types';

export function InputForm({
  form,
  setForm,
  error,
  onSubmit,
  fillSample,
  onBack,
}: {
  form: FormState;
  setForm: (f: FormState) => void;
  error: string | null;
  onSubmit: () => void;
  fillSample: () => void;
  onBack: () => void;
}) {
  const [localError, setLocalError] = useState<string | null>(null);
  const update = (patch: Partial<FormState>) => setForm({ ...form, ...patch });

  const handleSubmit = () => {
    if (!form.birthDate) {
      setLocalError('생년월일을 입력해 주세요.');
      return;
    }
    if (!form.timeUnknown && !form.birthTime) {
      setLocalError('출생 시간을 입력하거나, 시간을 모른다면 [시간 모름]을 켜 주세요.');
      return;
    }
    setLocalError(null);
    onSubmit();
  };

  const shown = localError ?? error;

  return (
    <main className="form-wrap">
      <div className="form-head">
        <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ paddingLeft: 0 }}>
          ← 처음으로
        </button>
        <span className="eyebrow" style={{ display: 'flex', marginTop: 14 }}>
          Step 1 / 2 · Input
        </span>
        <h1>진단에 필요한 최소 정보</h1>
        <p className="lead">
          상호(또는 이름), 업종, 생년월일. 시간을 모르면 켜 두면 됩니다. 주민등록번호·사업자번호·연락처는 받지 않습니다.
          입력값은 서버로 보내지 않고 브라우저에서 계산합니다.
        </p>
      </div>

      <div className="card">
        <div className="form-section">
          <div className="form-section-head">
            <span className="fs-no">A</span>
            <div>
              <h3>사업 정보</h3>
              <p className="micro">업종은 궁합 점수와 브랜드 팔레트의 기준이 됩니다.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="name">상호 또는 이름</label>
              <input
                id="name"
                type="text"
                placeholder="예: 미래소년, 김사장"
                value={form.name}
                onChange={(e) => update({ name: e.target.value })}
                maxLength={20}
              />
              <span className="hint">리포트 제목에만 쓰입니다.</span>
            </div>

            <div className="field">
              <label htmlFor="city">출생지</label>
              <select id="city" value={form.city} onChange={(e) => update({ city: e.target.value })}>
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} (동경 {c.longitude}°)
                  </option>
                ))}
              </select>
              <span className="hint">진태양시 보정에 쓰입니다.</span>
            </div>

            <div className="field full">
              <label>업종</label>
              <div className="industry-grid">
                {INDUSTRY_OPTIONS.map((i) => (
                  <button
                    key={i.key}
                    type="button"
                    className={form.industry === i.key ? 'on' : ''}
                    onClick={() => update({ industry: i.key })}
                  >
                    <span>{i.label}</span>
                    <span className="el">
                      {i.elements[0]}·{i.elements[1]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field full">
              <label>
                올해 가장 고민인 것 <span className="micro">(선택)</span>
              </label>
              <div className="seg" style={{ flexWrap: 'wrap' }}>
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={form.goal === g ? 'on' : ''}
                    onClick={() => update({ goal: form.goal === g ? '' : g })}
                    style={{ flex: '0 0 auto', minWidth: 0 }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <hr className="rule" />

        <div className="form-section">
          <div className="form-section-head">
            <span className="fs-no">B</span>
            <div>
              <h3>출생 정보</h3>
              <p className="micro">만세력 계산에 필요한 최소 항목입니다. 시간을 모르면 6자로 계산합니다.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="birthDate">생년월일</label>
              <input
                id="birthDate"
                type="date"
                min="1900-01-01"
                max="2026-12-31"
                value={form.birthDate}
                onChange={(e) => update({ birthDate: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="birthTime">
                출생 시간 <span className="micro">(선택)</span>
              </label>
              <input
                id="birthTime"
                type="time"
                value={form.birthTime}
                disabled={form.timeUnknown}
                onChange={(e) => update({ birthTime: e.target.value })}
                style={{ opacity: form.timeUnknown ? 0.4 : 1 }}
              />
              <label className="hint" style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.timeUnknown}
                  onChange={(e) => update({ timeUnknown: e.target.checked })}
                  style={{ accentColor: '#C6A667' }}
                />
                시간을 몰라요 (시주 제외 6자로 계산)
              </label>
            </div>

            <div className="field">
              <label>달력</label>
              <div className="seg">
                <button
                  type="button"
                  className={form.calendar === 'solar' ? 'on' : ''}
                  onClick={() => update({ calendar: 'solar', isLeap: false })}
                >
                  양력
                </button>
                <button type="button" className={form.calendar === 'lunar' ? 'on' : ''} onClick={() => update({ calendar: 'lunar' })}>
                  음력
                </button>
              </div>
              {form.calendar === 'lunar' && (
                <label className="hint" style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isLeap}
                    onChange={(e) => update({ isLeap: e.target.checked })}
                    style={{ accentColor: '#C6A667' }}
                  />
                  윤달입니다
                </label>
              )}
            </div>

            <div className="field">
              <label>성별</label>
              <div className="seg">
                <button type="button" className={form.gender === 'male' ? 'on' : ''} onClick={() => update({ gender: 'male' })}>
                  남
                </button>
                <button type="button" className={form.gender === 'female' ? 'on' : ''} onClick={() => update({ gender: 'female' })}>
                  여
                </button>
                <button
                  type="button"
                  className={form.gender === 'unknown' ? 'on' : ''}
                  onClick={() => update({ gender: 'unknown' })}
                >
                  미선택
                </button>
              </div>
              <span className="hint">대운(10년 흐름)의 순행·역행을 가르는 데 씁니다.</span>
            </div>
          </div>

          <details className="advanced">
            <summary>계산 옵션 (고급) — 기본값 그대로 쓰셔도 됩니다</summary>
            <div className="field" style={{ paddingTop: 12 }}>
              <label>진태양시 보정</label>
              <div className="seg">
                <button type="button" className={form.trueSolarTime ? 'on' : ''} onClick={() => update({ trueSolarTime: true })}>
                  적용 (권장)
                </button>
                <button type="button" className={!form.trueSolarTime ? 'on' : ''} onClick={() => update({ trueSolarTime: false })}>
                  미적용
                </button>
              </div>
              <span className="hint">
                경도 1도당 4분, 표준 자오선 135°. 서울은 약 -32분. 과거 표준시(1954~1961)와 서머타임(1948~1960,
                1987~1988)도 자동 반영합니다.
              </span>
            </div>
            <div className="field">
              <label>균시차 보정</label>
              <div className="seg">
                <button type="button" className={!form.equationOfTime ? 'on' : ''} onClick={() => update({ equationOfTime: false })}>
                  미적용 (전통)
                </button>
                <button type="button" className={form.equationOfTime ? 'on' : ''} onClick={() => update({ equationOfTime: true })}>
                  적용
                </button>
              </div>
              <span className="hint">태양 궤도에 의한 ±16분 내외 차이. 기본은 전통 방식대로 미적용입니다.</span>
            </div>
            <div className="field">
              <label>자시(23:00~23:59) 일주 경계</label>
              <div className="seg">
                <button type="button" className={form.dayBoundary === 'jasi' ? 'on' : ''} onClick={() => update({ dayBoundary: 'jasi' })}>
                  야자시설 (다음날)
                </button>
                <button
                  type="button"
                  className={form.dayBoundary === 'midnight' ? 'on' : ''}
                  onClick={() => update({ dayBoundary: 'midnight' })}
                >
                  조자시설 (당일)
                </button>
              </div>
              <span className="hint">한국 명리 표준은 야자시설입니다. 학파에 따라 다르므로 옵션으로 둡니다.</span>
            </div>
          </details>
        </div>

        {shown && <div className="error">{shown}</div>}

        <div className="form-foot">
          <button className="btn btn-ghost" onClick={fillSample} type="button">
            샘플로 채우기
          </button>
          <button className="btn btn-primary" onClick={handleSubmit} type="button">
            3줄 진단 받기 →
          </button>
        </div>
      </div>
    </main>
  );
}
