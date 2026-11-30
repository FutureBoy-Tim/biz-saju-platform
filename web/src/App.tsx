import { useMemo, useState } from 'react';
import { computeChart, type ChartFacts } from '@engine';
import { Landing } from './components/Landing';
import { InputForm } from './components/InputForm';
import { ResultView } from './components/ResultView';
import { PrintReport } from './components/PrintReport';
import { DEFAULT_FORM, SAMPLE_FORM, toBirthInput, type FormState } from './types';

type Step = 'landing' | 'input' | 'result';

export default function App() {
  const [step, setStep] = useState<Step>('landing');
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [chart, setChart] = useState<ChartFacts | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);
  const [partner, setPartner] = useState<ChartFacts | null>(null);
  const [partnerName, setPartnerName] = useState('');

  // 랜딩 미리보기용 샘플 원국 (같은 엔진으로 계산)
  const sample = useMemo(() => {
    try {
      return computeChart(toBirthInput(SAMPLE_FORM), {});
    } catch {
      return null;
    }
  }, []);

  const start = () => {
    setError(null);
    setStep('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = () => {
    try {
      const c = computeChart(toBirthInput(form), {});
      setChart(c);
      setPartner(null);
      setPartnerName('');
      setError(null);
      setStep('result');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch (e) {
      setError(e instanceof Error ? e.message : '계산하지 못했습니다. 입력값을 확인해 주세요.');
    }
  };

  const restart = () => {
    setStep('input');
    setChart(null);
    setPartner(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setStep('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const doPrint = () => {
    setPrinting(true);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPrinting(false), 400);
    }, 120);
  };

  return (
    <div className="app">
      <div className="no-print">
        <div className="shell">
          <TopBar onHome={goHome} />

          {step === 'landing' && <Landing sample={sample} onStart={start} />}

          {step === 'input' && (
            <InputForm
              form={form}
              setForm={setForm}
              error={error}
              onSubmit={submit}
              fillSample={() => {
                setForm(SAMPLE_FORM);
                setError(null);
              }}
              onBack={goHome}
            />
          )}

          {step === 'result' && chart && (
            <ResultView
              chart={chart}
              form={form}
              partner={partner}
              partnerName={partnerName}
              onPartner={(c, n) => {
                setPartner(c);
                setPartnerName(n);
              }}
              onRestart={restart}
              onPrint={doPrint}
            />
          )}

          <Footer />
        </div>
      </div>
      {printing && chart && (
        <PrintReport chart={chart} form={form} partner={partner} partnerName={partnerName} />
      )}
    </div>
  );
}

function TopBar({ onHome }: { onHome: () => void }) {
  return (
    <header className="topbar">
      <button className="brand btn-ghost btn" onClick={onHome} style={{ border: 0, padding: 0 }}>
        <span className="brand-mark">年</span>
        <span>Futureboy Biz Saju</span>
      </button>
      <div className="topbar-actions">
        <span className="micro">미래소년 AI 마케팅 연구소</span>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <p>
        미래소년 비즈니스 사주 · MVP 1차. 본 서비스는 전통 명리학을 현대적으로 해석한 참고 자료이며,
        의료·법률·세무·투자 자문이 아닙니다. 사업상 최종 결정과 그 결과는 이용자에게 있습니다.
      </p>
      <p>
        계산: manseryeok 2.0 (KASI 절기·음력, MIT) · 교차 검증: lunar-typescript 1.8 (MIT)
        <br />
        해석: 규칙 기반 템플릿 (LLM 미사용) · 모든 문장에 계산 근거 표시
      </p>
    </footer>
  );
}
