import React, { useState } from 'react';
import { HelpCircle, BookOpen } from 'lucide-react';
import { SECTIONS } from '../surveyConfig.ts';
import { QuestionnaireItem } from '../types.ts';

interface ScenarioScreenProps {
  savedAnswers: { [code: string]: any };
  onSave: (answers: { [code: string]: any }) => void;
  onBack: () => void;
}

export default function ScenarioScreen({ savedAnswers, onSave, onBack }: ScenarioScreenProps) {
  const sectionConfig = SECTIONS.find(s => s.id === 'C')!;
  
  const [C1, setC1] = useState<string>(savedAnswers['C1'] || '');
  const [C2, setC2] = useState<string>(savedAnswers['C2'] || '');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!C1 || !C2) {
      setError('Please answer both comprehension questions to proceed.');
      return;
    }
    setError('');
    onSave({ C1, C2 });
  };

  const getQuestionItem = (code: string): QuestionnaireItem => {
    return sectionConfig.items.find(i => i.code === code)!;
  };

  const qC1 = getQuestionItem('C1');
  const qC2 = getQuestionItem('C2');

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8" id="scenario-layout">
      {/* Scenario Text Sidebar (Keeps scenario text visible while answering as per WCAG guidelines) */}
      <div className="lg:col-span-5 space-y-6 bg-slate-900 text-slate-100 p-6 md:p-8 rounded-2xl shadow-sm h-fit lg:sticky lg:top-4" id="scenario-sidebar">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-display font-bold text-white">Research Scenario</h2>
        </div>
        
        <div className="prose prose-invert prose-sm text-slate-300 space-y-4">
          <p className="font-semibold text-white">Read the following scenario carefully:</p>
          <p className="leading-relaxed">
            Imagine that the Government of Bangladesh introduces an <strong>Algorithm-Assisted Public Scholarship Decision System</strong>.
          </p>
          <p className="leading-relaxed">
            The system evaluates applications for a government education scholarship. It processes information submitted by applicants, such as academic results, household financial information, educational background and other eligibility-related records.
          </p>
          <p className="leading-relaxed">
            The computer system produces an eligibility score and recommends whether an applicant should receive the scholarship. A responsible government officer then uses this recommendation when making the final decision.
          </p>
          <p className="leading-relaxed text-xs text-slate-400 border-l-2 border-indigo-500 pl-3 italic">
            The system may influence decisions that have an important effect on applicants. However, the scenario does not tell you whether the system is transparent, fair, accurate, accountable or secure. The following questions ask for your assessment of how such a system should be evaluated and whether you would accept its use.
          </p>
          <p className="leading-relaxed text-xs text-indigo-300 font-semibold mt-4">
            For the remainder of the questionnaire, the phrase “the system” refers only to this Algorithm-Assisted Public Scholarship Decision System.
          </p>
        </div>

        <div className="border-t border-white/10 pt-4 mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-2 flex items-center gap-2">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            Simple Definition
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            In this questionnaire, an algorithm-assisted system means computer software that processes data according to programmed rules or statistical models and provides a recommendation or score that influences a government decision.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed mt-1">
            It does not mean that the computer acts entirely without human involvement.
          </p>
        </div>
      </div>

      {/* Questions Column */}
      <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10" id="scenario-questions-card">
        <div className="border-b border-gray-100 pb-6 mb-8">
          <h2 className="text-xl font-display font-bold text-gray-900">Scenario Comprehension Check</h2>
          <p className="text-sm text-gray-500 mt-1">
            To ensure precise evaluation, please answer these two questions based on the scenario on the left.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium" id="scenario-error">
              {error}
            </div>
          )}

          {/* C1 Comprehension Question 1 */}
          <fieldset className="space-y-3" id="fieldset-C1">
            <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
              C1. {qC1.text} <span className="text-red-500">*</span>
            </legend>
            <div className="space-y-2.5 mt-2">
              {qC1.options?.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[50px] ${
                    C1 === opt ? 'border-indigo-600 bg-indigo-50/10' : 'border-gray-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="C1"
                    value={opt}
                    checked={C1 === opt}
                    onChange={(e) => setC1(e.target.value)}
                    className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                  />
                  <span className="text-xs sm:text-sm font-medium text-gray-800 leading-relaxed">{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* C2 Comprehension Question 2 */}
          <fieldset className="space-y-3" id="fieldset-C2">
            <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
              C2. {qC2.text} <span className="text-red-500">*</span>
            </legend>
            <div className="space-y-2.5 mt-2">
              {qC2.options?.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[50px] ${
                    C2 === opt ? 'border-indigo-600 bg-indigo-50/10' : 'border-gray-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="C2"
                    value={opt}
                    checked={C2 === opt}
                    onChange={(e) => setC2(e.target.value)}
                    className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                  />
                  <span className="text-xs sm:text-sm font-medium text-gray-800 leading-relaxed">{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Navigation Action */}
          <div className="flex justify-between items-center border-t border-gray-100 pt-8 mt-4">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
              id="btn-scenario-back"
            >
              Back
            </button>
            
            <button
              type="submit"
              className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
              id="btn-scenario-continue"
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
