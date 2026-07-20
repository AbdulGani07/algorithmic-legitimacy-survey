import React, { useState } from 'react';
import { Users, Info } from 'lucide-react';
import { SECTIONS } from '../surveyConfig.ts';
import { QuestionnaireItem } from '../types.ts';

interface DemographicsScreenProps {
  savedAnswers: { [code: string]: any };
  onSave: (answers: { [code: string]: any }) => void;
  onBack: () => void;
}

export default function DemographicsScreen({ savedAnswers, onSave, onBack }: DemographicsScreenProps) {
  const sectionConfig = SECTIONS.find(s => s.id === 'O')!;

  const [O1, setO1] = useState<string>(savedAnswers['O1'] || '');
  const [O2, setO2] = useState<string>(savedAnswers['O2'] || '');
  const [O3, setO3] = useState<string>(savedAnswers['O3'] || '');
  const [O4, setO4] = useState<string>(savedAnswers['O4'] || '');
  const [O5, setO5] = useState<string>(savedAnswers['O5'] || '');
  const [O6, setO6] = useState<string>(savedAnswers['O6'] || '');
  const [O7, setO7] = useState<string>(savedAnswers['O7'] || '');
  const [O8, setO8] = useState<string>(savedAnswers['O8'] || '');
  const [O9, setO9] = useState<string>(savedAnswers['O9'] || '');
  const [O10, setO10] = useState<string>(savedAnswers['O10'] || '');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!O1 || !O2 || !O3 || !O4 || !O5 || !O6 || !O7 || !O8 || !O9 || !O10) {
      setError('Please answer all demographic questions to continue.');
      return;
    }
    setError('');
    onSave({ O1, O2, O3, O4, O5, O6, O7, O8, O9, O10 });
  };

  const getItem = (code: string): QuestionnaireItem => {
    return sectionConfig.items.find(i => i.code === code)!;
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" id="demographics-card">
      <div className="p-6 md:p-10 border-b border-gray-100">
        <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 flex items-center gap-3">
          <Users className="w-6 h-6 text-indigo-600" />
          Section O: Demographic Information
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          This data is confidential, stored anonymously, and used purely for statistical aggregation and analytical control.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium" id="demographics-error">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* O1 Gender */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-900">
              O1. Gender <span className="text-red-500">*</span>
            </label>
            <select
              value={O1}
              onChange={(e) => setO1(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O1"
            >
              <option value="">-- Select --</option>
              {getItem('O1').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O2 Age Group */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-900">
              O2. Age Group <span className="text-red-500">*</span>
            </label>
            <select
              value={O2}
              onChange={(e) => setO2(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O2"
            >
              <option value="">-- Select --</option>
              {getItem('O2').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O3 Education */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-semibold text-gray-900">
              O3. Highest Education Level Completed <span className="text-red-500">*</span>
            </label>
            <select
              value={O3}
              onChange={(e) => setO3(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O3"
            >
              <option value="">-- Select --</option>
              {getItem('O3').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O4 Student Status */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-900">
              O4. Current Student Status <span className="text-red-500">*</span>
            </label>
            <select
              value={O4}
              onChange={(e) => setO4(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O4"
            >
              <option value="">-- Select --</option>
              {getItem('O4').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O5 Occupation */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-900">
              O5. Current Occupation <span className="text-red-500">*</span>
            </label>
            <select
              value={O5}
              onChange={(e) => setO5(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O5"
            >
              <option value="">-- Select --</option>
              {getItem('O5').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O6 Area of Residence */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-900">
              O6. Area of Residence <span className="text-red-500">*</span>
            </label>
            <select
              value={O6}
              onChange={(e) => setO6(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O6"
            >
              <option value="">-- Select --</option>
              {getItem('O6').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O7 Administrative Division */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-900">
              O7. Administrative Division <span className="text-red-500">*</span>
            </label>
            <select
              value={O7}
              onChange={(e) => setO7(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O7"
            >
              <option value="">-- Select --</option>
              {getItem('O7').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O8 Internet Use Frequency */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-semibold text-gray-900">
              O8. Internet-use Frequency <span className="text-red-500">*</span>
            </label>
            <select
              value={O8}
              onChange={(e) => setO8(e.target.value)}
              className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              id="select-O8"
            >
              <option value="">-- Select --</option>
              {getItem('O8').options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* O9 Personal Experience with Scholarship */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-semibold text-gray-900 leading-relaxed">
              O9. Have you or an immediate family member ever applied for a government scholarship or education benefit? <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
              {getItem('O9').options?.map(opt => (
                <label
                  key={opt}
                  className={`flex items-center gap-2 px-3 py-3 border rounded-xl cursor-pointer transition-all hover:bg-slate-50 text-xs font-semibold ${
                    O9 === opt ? 'border-indigo-600 bg-indigo-50/15 text-indigo-900' : 'border-gray-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="O9"
                    value={opt}
                    checked={O9 === opt}
                    onChange={(e) => setO9(e.target.value)}
                    className="w-3.5 h-3.5 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          {/* O10 Public Sector Experience */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-semibold text-gray-900 leading-relaxed">
              O10. Have you ever worked in a government or public-sector institution? <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
              {getItem('O10').options?.map(opt => (
                <label
                  key={opt}
                  className={`flex items-center gap-2 px-3 py-3 border rounded-xl cursor-pointer transition-all hover:bg-slate-50 text-xs font-semibold ${
                    O10 === opt ? 'border-indigo-600 bg-indigo-50/15 text-indigo-900' : 'border-gray-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="O10"
                    value={opt}
                    checked={O10 === opt}
                    onChange={(e) => setO10(e.target.value)}
                    className="w-3.5 h-3.5 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Action */}
        <div className="flex justify-between items-center border-t border-gray-100 pt-8 mt-4">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
            id="btn-demographics-back"
          >
            Back
          </button>
          
          <button
            type="submit"
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
            id="btn-demographics-continue"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
