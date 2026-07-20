import React, { useState, useEffect } from 'react';
import WelcomeScreen from './components/WelcomeScreen.tsx';
import EligibilityScreen from './components/EligibilityScreen.tsx';
import IneligibleScreen from './components/IneligibleScreen.tsx';
import BackgroundScreen from './components/BackgroundScreen.tsx';
import ScenarioScreen from './components/ScenarioScreen.tsx';
import SurveyStatementsScreen from './components/SurveyStatementsScreen.tsx';
import DemographicsScreen from './components/DemographicsScreen.tsx';
import OpenCommentsScreen from './components/OpenCommentsScreen.tsx';
import ReviewSubmitScreen from './components/ReviewSubmitScreen.tsx';
import CompletionScreen from './components/CompletionScreen.tsx';
import AdminPanel from './components/AdminPanel.tsx';
import { RefreshCw, BookOpen, Clock, HelpCircle } from 'lucide-react';

// Safe wrapper for localStorage to prevent crashes in sandboxed iframe contexts
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage is blocked or unavailable in this iframe environment:', e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('localStorage is blocked or unavailable in this iframe environment:', e);
    }
  },
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('localStorage is blocked or unavailable in this iframe environment:', e);
    }
  }
};


const STEPS_ORDER = [
  'welcome',
  'eligibility',
  'B',
  'C',
  'D-F',
  'G',
  'H',
  'I',
  'J-K',
  'O',
  'P',
  'review',
  'complete'
];

export default function App() {
  const [step, setStep] = useState<string>('welcome');
  const [sessionId, setSessionId] = useState<string>('');
  const [answers, setAnswers] = useState<{ [code: string]: any }>({});
  const [ineligibleReason, setIneligibleReason] = useState<string>('');
  const [receiptCode, setReceiptCode] = useState<string>('');
  const [viewAdmin, setViewAdmin] = useState<boolean>(false);
  const [appLoading, setAppLoading] = useState<boolean>(true);

  // Resume Draft Autosave and Session Recovery on load
  useEffect(() => {
    const recoveredSessionId = safeLocalStorage.getItem('active_survey_session_id');
    if (recoveredSessionId) {
      resumeSession(recoveredSessionId);
    } else {
      setAppLoading(false);
    }
  }, []);

  const resumeSession = async (id: string) => {
    try {
      const res = await fetch(`/api/survey/session/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSessionId(data.id);
        setAnswers(data.answers || {});
        
        if (data.status === 'submitted') {
          setReceiptCode(data.receiptCode || 'Submitted');
          setStep('complete');
        } else {
          setStep(data.currentStep || 'B');
        }
      } else {
        safeLocalStorage.removeItem('active_survey_session_id');
      }
    } catch (err) {
      console.error('Failed to resume draft session:', err);
    } finally {
      setAppLoading(false);
    }
  };

  const handleEligible = (newSessionId: string) => {
    setSessionId(newSessionId);
    safeLocalStorage.setItem('active_survey_session_id', newSessionId);
    // Move to Section B
    setStep('B');
  };

  const handleIneligible = (reason: string) => {
    setIneligibleReason(reason);
    setStep('ineligible');
  };

  // Generic intermediate save handler
  const handleSaveStepAnswers = async (stepAnswers: { [code: string]: any }, nextStep?: string) => {
    const updatedAnswers = { ...answers, ...stepAnswers };
    setAnswers(updatedAnswers);

    const targetStep = nextStep || getNextStepCode();

    // Autosave payload to server database
    if (sessionId) {
      try {
        await fetch(`/api/survey/session/${sessionId}/save`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            answers: stepAnswers,
            currentStep: targetStep
          })
        });
      } catch (err) {
        console.error('Autosave background trigger failed:', err);
      }
    }

    setStep(targetStep);
  };

  const handleBack = () => {
    const currIdx = STEPS_ORDER.indexOf(step);
    if (currIdx > 0) {
      setStep(STEPS_ORDER[currIdx - 1]);
    }
  };

  const getNextStepCode = (): string => {
    const currIdx = STEPS_ORDER.indexOf(step);
    if (currIdx < STEPS_ORDER.length - 1) {
      return STEPS_ORDER[currIdx + 1];
    }
    return 'review';
  };

  const handleFinalSubmit = async () => {
    if (!sessionId) return;
    const res = await fetch(`/api/survey/session/${sessionId}/submit`, {
      method: 'POST'
    });
    const data = await res.json();
    if (res.ok) {
      setReceiptCode(data.receiptCode);
      safeLocalStorage.removeItem('active_survey_session_id');
      setStep('complete');
    } else {
      throw new Error(data.error || 'Failed to submit responses.');
    }
  };

  const handleRestartSurvey = () => {
    // Clear state completely
    setSessionId('');
    setAnswers({});
    setIneligibleReason('');
    setReceiptCode('');
    safeLocalStorage.removeItem('active_survey_session_id');
    setStep('welcome');
  };

  // Render loading screen on start
  if (appLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-500 font-mono">Loading questionnaire engine...</p>
        </div>
      </div>
    );
  }

  // ==================== ADMINISTRATIVE ROUTING TRIGGER ====================
  if (viewAdmin) {
    return <AdminPanel onClose={() => setViewAdmin(false)} />;
  }

  // ==================== RESPONDENT ROUTING CORE ====================
  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4 flex flex-col justify-between" id="respondent-app-layout">
      <main className="flex-1 max-w-7xl w-full mx-auto flex items-center justify-center">
        {step === 'welcome' && (
          <WelcomeScreen onNext={() => setStep('eligibility')} onAdminClick={() => setViewAdmin(true)} />
        )}

        {step === 'eligibility' && (
          <EligibilityScreen onEligible={handleEligible} onIneligible={handleIneligible} onBack={handleRestartSurvey} />
        )}

        {step === 'ineligible' && (
          <IneligibleScreen reason={ineligibleReason} onRestart={handleRestartSurvey} />
        )}

        {step === 'B' && (
          <BackgroundScreen savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'C' && (
          <ScenarioScreen savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'D-F' && (
          <SurveyStatementsScreen pageIndex={1} savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'G' && (
          <SurveyStatementsScreen pageIndex={2} savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'H' && (
          <SurveyStatementsScreen pageIndex={3} savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'I' && (
          <SurveyStatementsScreen pageIndex={4} savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'J-K' && (
          <SurveyStatementsScreen pageIndex={5} savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'O' && (
          <DemographicsScreen savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans)} onBack={handleBack} />
        )}

        {step === 'P' && (
          <OpenCommentsScreen savedAnswers={answers} onSave={(ans) => handleSaveStepAnswers(ans, 'review')} onBack={handleBack} />
        )}

        {step === 'review' && (
          <ReviewSubmitScreen
            answers={answers}
            onNavigateToStep={(targetStep) => setStep(targetStep)}
            onSubmit={handleFinalSubmit}
            onBack={() => setStep('P')}
          />
        )}

        {step === 'complete' && (
          <CompletionScreen receiptCode={receiptCode} />
        )}
      </main>

      {/* Persistent humble progress tracker during active survey (Section B-P) */}
      {['B', 'C', 'D-F', 'G', 'H', 'I', 'J-K', 'O', 'P', 'review'].includes(step) && (
        <footer className="max-w-2xl w-full mx-auto mt-10" id="survey-footer">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2">
            <span>Survey Progress</span>
            <span className="font-mono">
              {Math.round((STEPS_ORDER.indexOf(step) / (STEPS_ORDER.length - 2)) * 100)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${(STEPS_ORDER.indexOf(step) / (STEPS_ORDER.length - 2)) * 100}%` }}
            ></div>
          </div>
        </footer>
      )}
    </div>
  );
}
