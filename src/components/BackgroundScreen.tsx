import React, { useState, useEffect } from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';
import { SECTIONS, checkB3Validity } from '../surveyConfig.ts';
import { QuestionnaireItem } from '../types.ts';

interface BackgroundScreenProps {
  savedAnswers: { [code: string]: any };
  onSave: (answers: { [code: string]: any }) => void;
  onBack: () => void;
}

export default function BackgroundScreen({ savedAnswers, onSave, onBack }: BackgroundScreenProps) {
  const sectionConfig = SECTIONS.find(s => s.id === 'B')!;
  
  const [B1, setB1] = useState<string>(savedAnswers['B1'] || '');
  const [B2, setB2] = useState<string>(savedAnswers['B2'] || '');
  const [B3, setB3] = useState<string[]>(savedAnswers['B3'] || []);
  const [B4, setB4] = useState<string>(savedAnswers['B4'] || '');
  const [B5, setB5] = useState<string>(savedAnswers['B5'] || '');
  const [error, setError] = useState<string>('');

  // Handle mutually exclusive check for B3
  const handleB3Change = (option: string) => {
    let updated = [...B3];
    const isChecked = updated.includes(option);

    if (isChecked) {
      updated = updated.filter(o => o !== option);
    } else {
      // Exclusivity rules
      if (option === 'I have not used any such service') {
        updated = ['I have not used any such service'];
      } else if (option === 'I am not sure') {
        updated = ['I am not sure'];
      } else {
        updated = updated.filter(
          o => o !== 'I have not used any such service' && o !== 'I am not sure'
        );
        updated.push(option);
      }
    }
    setB3(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!B1 || !B2 || B3.length === 0 || !B4 || !B5) {
      setError('Please answer all questions before proceeding.');
      return;
    }

    if (!checkB3Validity(B3)) {
      setError('Invalid option combination in B3: exclusive choices cannot be combined with other selections.');
      return;
    }

    setError('');
    onSave({ B1, B2, B3, B4, B5 });
  };

  const getQuestionItem = (code: string): QuestionnaireItem => {
    return sectionConfig.items.find(i => i.code === code)!;
  };

  const qB1 = getQuestionItem('B1');
  const qB2 = getQuestionItem('B2');
  const qB3 = getQuestionItem('B3');
  const qB4 = getQuestionItem('B4');
  const qB5 = getQuestionItem('B5');

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" id="background-card">
      <div className="p-6 md:p-10 border-b border-gray-100">
        <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-indigo-600" />
          {sectionConfig.title}
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Your background knowledge and previous interaction with digital government services.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium" id="background-error">
            {error}
          </div>
        )}

        {/* B1 Previous use of digital services */}
        <fieldset className="space-y-3" id="fieldset-B1">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            B1. {qB1.text} <span className="text-red-500">*</span>
          </legend>
          {qB1.description && (
            <p className="text-xs text-gray-500 leading-relaxed bg-slate-50 p-4 rounded-xl border border-gray-100">
              {qB1.description}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            {qB1.options?.map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[56px] ${
                  B1 === opt ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="B1"
                  value={opt}
                  checked={B1 === opt}
                  onChange={(e) => setB1(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* B2 Frequency of use */}
        <fieldset className="space-y-3" id="fieldset-B2">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            B2. {qB2.text} <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            {qB2.options?.map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[50px] ${
                  B2 === opt ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="B2"
                  value={opt}
                  checked={B2 === opt}
                  onChange={(e) => setB2(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* B3 Digital services used */}
        <fieldset className="space-y-3" id="fieldset-B3">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            B3. {qB3.text} <span className="text-red-500">*</span>
          </legend>
          <p className="text-xs text-amber-600 italic bg-amber-50 p-3 rounded-lg border border-amber-100">
            Note: Exclusive options (e.g. "I have not used any such service" or "I am not sure") cannot be combined with any other choice.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            {qB3.options?.map((opt) => {
              const isChecked = B3.includes(opt);
              return (
                <label
                  key={opt}
                  className={`flex items-start gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[54px] ${
                    isChecked ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                  }`}
                >
                  <input
                    type="checkbox"
                    name="B3"
                    value={opt}
                    checked={isChecked}
                    onChange={() => handleB3Change(opt)}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 mt-0.5"
                  />
                  <span className="text-xs font-medium text-gray-800 select-none leading-relaxed">{opt}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* B4 Experience with automated decisions */}
        <fieldset className="space-y-3" id="fieldset-B4">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            B4. {qB4.text} <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            {qB4.options?.map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[56px] ${
                  B4 === opt ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="B4"
                  value={opt}
                  checked={B4 === opt}
                  onChange={(e) => setB4(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* B5 Previous knowledge of AI */}
        <fieldset className="space-y-3" id="fieldset-B5">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            B5. {qB5.text} <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            {qB5.options?.map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[50px] ${
                  B5 === opt ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="B5"
                  value={opt}
                  checked={B5 === opt}
                  onChange={(e) => setB5(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt}</span>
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
            id="btn-background-back"
          >
            Back
          </button>
          
          <button
            type="submit"
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
            id="btn-background-continue"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
