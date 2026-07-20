import React, { useState, useEffect } from 'react';
import { HelpCircle, Star, MessageSquareCode } from 'lucide-react';
import { SECTIONS, ALL_ITEMS, LIKERT_OPTIONS } from '../surveyConfig.ts';

interface SurveyStatementsScreenProps {
  pageIndex: number; // 1 to 5
  savedAnswers: { [code: string]: any };
  onSave: (answers: { [code: string]: any }) => void;
  onBack: () => void;
}

export default function SurveyStatementsScreen({ pageIndex, savedAnswers, onSave, onBack }: SurveyStatementsScreenProps) {
  // Map page indexes to specific question codes to ensure they load precisely
  const getPageItems = () => {
    switch (pageIndex) {
      case 1:
        // Procedural Fairness (PF1-4), Accountability (AC1-4), Technical Reliability (TR1-4)
        return ALL_ITEMS.filter(item => item.code.startsWith('PF') || item.code.startsWith('AC') || item.code.startsWith('TR'));
      case 2:
        // Citizen Trust (CT1-4) with QC1 midway
        const ct1 = ALL_ITEMS.find(i => i.code === 'CT1')!;
        const ct2 = ALL_ITEMS.find(i => i.code === 'CT2')!;
        const qc1 = ALL_ITEMS.find(i => i.code === 'QC1')!;
        const ct3 = ALL_ITEMS.find(i => i.code === 'CT3')!;
        const ct4 = ALL_ITEMS.find(i => i.code === 'CT4')!;
        return [ct1, ct2, qc1, ct3, ct4];
      case 3:
        // Algorithmic Legitimacy (AL1-4)
        return ALL_ITEMS.filter(item => item.code.startsWith('AL'));
      case 4:
        // Compliance Intention (CI1-4)
        return ALL_ITEMS.filter(item => item.code.startsWith('CI'));
      case 5:
        // Institutional Trust (IT1-3) and AI Familiarity (AF1-3)
        return ALL_ITEMS.filter(item => item.code.startsWith('IT') || item.code.startsWith('AF'));
      default:
        return [];
    }
  };

  const items = getPageItems();

  const [answers, setAnswers] = useState<{ [code: string]: string }>(() => {
    const initial: { [code: string]: string } = {};
    for (const item of items) {
      initial[item.code] = savedAnswers[item.code] || '';
    }
    return initial;
  });

  const [error, setError] = useState<string>('');

  // Sync state if savedAnswers updates or if pageIndex changes
  useEffect(() => {
    const updated: { [code: string]: string } = {};
    for (const item of getPageItems()) {
      updated[item.code] = savedAnswers[item.code] || '';
    }
    setAnswers(updated);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pageIndex, savedAnswers]);

  const handleSelectOption = (code: string, option: string) => {
    setAnswers(prev => ({
      ...prev,
      [code]: option
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if any required statement on this page is unanswered
    const unanswered = items.filter(item => item.required && !answers[item.code]);
    if (unanswered.length > 0) {
      setError('Please provide a response for all statements to continue.');
      
      // Accessibility focus on the first invalid card
      const firstInvalidCode = unanswered[0].code;
      const element = document.getElementById(`card-${firstInvalidCode}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
      return;
    }

    setError('');
    onSave(answers);
  };

  const getPageTitle = () => {
    switch (pageIndex) {
      case 1: return 'Part 1: Fairness, Accountability & Technical Reliability';
      case 2: return 'Part 2: Citizen Trust';
      case 3: return 'Part 3: Algorithmic Legitimacy';
      case 4: return 'Part 4: Compliance Intention';
      case 5: return 'Part 5: Institutional Trust & AI Familiarity';
      default: return 'Survey Statements';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8" id={`statements-page-${pageIndex}`}>
      {/* Intro Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 flex items-center gap-3">
          <Star className="w-6 h-6 text-indigo-600 shrink-0" />
          {getPageTitle()}
        </h2>
        <p className="text-gray-500 text-sm mt-2 leading-relaxed">
          Please indicate how strongly you agree or disagree with each statement based on your perception of the scholarship system.
        </p>
        <div className="flex gap-2 items-center bg-indigo-50/40 p-4 rounded-xl border border-indigo-100/50 mt-4 text-xs text-indigo-800 leading-relaxed">
          <HelpCircle className="w-4 h-4 shrink-0 text-indigo-500" />
          <span>Scale: <strong>Strongly disagree</strong> (1) to <strong>Strongly agree</strong> (5).</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium shadow-sm" id="statements-error">
            {error}
          </div>
        )}

        {/* Statement Cards */}
        <div className="space-y-6">
          {items.map((item, idx) => {
            const isAttentionCheck = item.code === 'QC1';
            const selectedVal = answers[item.code];

            return (
              <div
                key={item.code}
                id={`card-${item.code}`}
                tabIndex={-1}
                className={`bg-white rounded-2xl p-6 md:p-8 border-2 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  selectedVal ? 'border-indigo-100/80' : 'border-gray-100'
                } ${isAttentionCheck ? 'bg-amber-50/10 border-amber-100/60' : ''}`}
              >
                {/* Statement index count & visual construct code represent privately */}
                <div className="flex justify-between items-start gap-4 mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold font-mono bg-slate-100 text-slate-700">
                    {idx + 1}
                  </span>
                  {isAttentionCheck && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-100 text-amber-800 animate-pulse">
                      Verification
                    </span>
                  )}
                </div>

                <p className={`text-base md:text-lg font-medium leading-relaxed mb-6 ${
                  isAttentionCheck ? 'text-amber-900 font-semibold' : 'text-gray-900'
                }`}>
                  {item.text} <span className="text-red-500">*</span>
                </p>

                {/* Responsive Option Selector */}
                {/* Grid for desktop layout and list for narrow mobile layout */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {LIKERT_OPTIONS.map((opt) => {
                    const isSelected = selectedVal === opt;
                    return (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => handleSelectOption(item.code, opt)}
                        className={`px-4 py-3 text-xs md:text-sm font-semibold rounded-xl border-2 transition-all cursor-pointer min-h-[46px] flex md:flex-col items-center justify-center text-center gap-2 md:gap-1.5 ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                            : 'border-gray-200 bg-white hover:bg-slate-50 text-gray-700'
                        }`}
                      >
                        {/* Radio visual design */}
                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-indigo-600' : 'border-gray-300'
                        }`}>
                          {isSelected && <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>}
                        </div>
                        <span className="leading-tight">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Action */}
        <div className="flex justify-between items-center bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
            id="btn-statements-back"
          >
            Back
          </button>
          
          <button
            type="submit"
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
            id="btn-statements-continue"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
