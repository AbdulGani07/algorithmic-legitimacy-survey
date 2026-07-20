import React, { useState } from 'react';
import { MessageSquare, Check } from 'lucide-react';
import { SECTIONS } from '../surveyConfig.ts';

interface OpenCommentsScreenProps {
  savedAnswers: { [code: string]: any };
  onSave: (answers: { [code: string]: any }) => void;
  onBack: () => void;
}

export default function OpenCommentsScreen({ savedAnswers, onSave, onBack }: OpenCommentsScreenProps) {
  const [P1, setP1] = useState<string>(savedAnswers['P1'] || '');
  const [P2, setP2] = useState<string>(savedAnswers['P2'] || '');
  const MAX_CHARS = 2000;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ P1, P2 });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" id="comments-card">
      <div className="p-6 md:p-10 border-b border-gray-100">
        <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-indigo-600" />
          Section P: Optional Perspectives
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          These qualitative questions are completely optional. Your personal feedback provides rich context for our analysis.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
        {/* P1 qualitative comment */}
        <div className="space-y-3" id="group-P1">
          <label className="block text-base font-semibold text-gray-900 leading-relaxed">
            P1. What is your greatest concern about using an algorithm-assisted system for government scholarship decisions? <span className="text-slate-400 font-normal text-xs">(Optional)</span>
          </label>
          <div className="relative">
            <textarea
              value={P1}
              onChange={(e) => setP1(e.target.value.slice(0, MAX_CHARS))}
              rows={5}
              placeholder="Type your concern here..."
              className="w-full p-4 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-sans leading-relaxed resize-none"
              id="textarea-P1"
            ></textarea>
            <span className="absolute bottom-3 right-4 text-xs font-mono text-gray-400">
              {MAX_CHARS - P1.length} characters remaining
            </span>
          </div>
        </div>

        {/* P2 qualitative comment */}
        <div className="space-y-3" id="group-P2">
          <label className="block text-base font-semibold text-gray-900 leading-relaxed">
            P2. What feature would make you more willing to trust such a system? <span className="text-slate-400 font-normal text-xs">(Optional)</span>
          </label>
          <div className="relative">
            <textarea
              value={P2}
              onChange={(e) => setP2(e.target.value.slice(0, MAX_CHARS))}
              rows={5}
              placeholder="Type your suggestions here..."
              className="w-full p-4 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-sans leading-relaxed resize-none"
              id="textarea-P2"
            ></textarea>
            <span className="absolute bottom-3 right-4 text-xs font-mono text-gray-400">
              {MAX_CHARS - P2.length} characters remaining
            </span>
          </div>
        </div>

        {/* Navigation Action */}
        <div className="flex justify-between items-center border-t border-gray-100 pt-8 mt-4">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
            id="btn-comments-back"
          >
            Back
          </button>
          
          <button
            type="submit"
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
            id="btn-comments-continue"
          >
            Review Questionnaire
          </button>
        </div>
      </form>
    </div>
  );
}
