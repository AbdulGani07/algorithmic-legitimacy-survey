import React, { useState } from 'react';
import { ShieldCheck, HelpCircle } from 'lucide-react';

interface EligibilityScreenProps {
  onEligible: (sessionId: string) => void;
  onIneligible: (reason: string) => void;
  onBack: () => void;
}

export default function EligibilityScreen({ onEligible, onIneligible, onBack }: EligibilityScreenProps) {
  const [A1, setA1] = useState<string>('');
  const [A2, setA2] = useState<string>('');
  const [A3, setA3] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!A1 || !A2 || !A3) {
      setError('Please answer all questions before proceeding.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // POST the answers to `/api/survey/session` to let the server manage eligibility branching,
      // record daily aggregate screenouts, and spawn a session token if accepted.
      const res = await fetch('/api/survey/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ A1, A2, A3 })
      });

      const data = await res.json();
      setLoading(false);

      if (data.eligible) {
        onEligible(data.sessionId);
      } else {
        onIneligible(data.reason);
      }
    } catch (err) {
      setLoading(false);
      setError('A network error occurred. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" id="eligibility-card">
      <div className="p-6 md:p-10 border-b border-gray-100">
        <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-indigo-600" />
          Section A: Eligibility & Consent
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Please answer the preliminary screening questions to determine eligibility.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium" id="eligibility-error">
            {error}
          </div>
        )}

        {/* A1 Age Confirmation */}
        <fieldset className="space-y-3" id="fieldset-A1">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            A1. Are you 18 years of age or older? <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            {['Yes', 'No'].map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[56px] ${
                  A1 === opt ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="A1"
                  value={opt}
                  checked={A1 === opt}
                  onChange={(e) => setA1(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* A2 Residency/Citizenship */}
        <fieldset className="space-y-3" id="fieldset-A2">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            A2. Are you currently a Bangladeshi citizen or a person ordinarily residing in Bangladesh? <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            {['Yes', 'No'].map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[56px] ${
                  A2 === opt ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="A2"
                  value={opt}
                  checked={A2 === opt}
                  onChange={(e) => setA2(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* A3 Consent Agreement */}
        <fieldset className="space-y-3" id="fieldset-A3">
          <legend className="block text-base font-semibold text-gray-900 leading-relaxed">
            A3. Consent <span className="text-red-500">*</span>
          </legend>
          <p className="text-xs text-gray-500 leading-relaxed bg-slate-50 p-4 rounded-xl border border-gray-100 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            I have read the participant statement on the previous screen, understand the purpose of the research, and voluntarily agree to participate.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
            {[
              { label: 'Yes, I consent to participate', value: 'Yes, I consent to participate' },
              { label: 'No, I do not consent', value: 'No, I do not consent' }
            ].map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-slate-50 min-h-[56px] ${
                  A3 === opt.value ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="A3"
                  value={opt.value}
                  checked={A3 === opt.value}
                  onChange={(e) => setA3(e.target.value)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-800">{opt.label}</span>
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
            id="btn-eligibility-back"
          >
            Back
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
            id="btn-eligibility-continue"
          >
            {loading ? 'Verifying...' : 'Continue'}
          </button>
        </div>
      </form>
    </div>
  );
}
