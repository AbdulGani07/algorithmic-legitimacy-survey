import React, { useState } from 'react';
import { CheckCircle, Copy, Check, Info } from 'lucide-react';
import { SURVEY_TITLE } from '../surveyConfig.ts';

interface CompletionScreenProps {
  receiptCode: string;
}

export default function CompletionScreen({ receiptCode }: CompletionScreenProps) {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(receiptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 text-center" id="completion-card">
      <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-8 h-8 text-emerald-600" />
      </div>

      <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900 mb-2" id="completion-title">
        Thank You!
      </h1>
      <p className="text-slate-500 font-sans text-sm leading-relaxed mb-8">
        Your questionnaire responses have been successfully submitted and stored. Your participation contributes valuable data to our research study on AI-driven governance in Bangladesh.
      </p>

      {/* Receipt code box */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 text-left space-y-3" id="receipt-box">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Anonymous Submission Receipt</span>
          {copied ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <Check className="w-3.5 h-3.5" /> Copied
            </span>
          ) : (
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
              id="btn-copy-receipt"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          )}
        </div>
        
        <div className="text-2xl font-mono font-bold tracking-widest text-slate-900 text-center py-2 select-all bg-white rounded-xl border border-gray-100 shadow-inner" id="receipt-code">
          {receiptCode}
        </div>

        <p className="text-[10px] text-slate-400 leading-normal flex items-start gap-1.5 pt-1">
          <Info className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
          Keep this code for your records as proof of participation. Since the survey is fully anonymous, this is the only code that connects your browser submission.
        </p>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <p className="text-xs font-medium text-slate-400 font-display leading-tight">
          {SURVEY_TITLE}
        </p>
        <p className="text-[10px] text-slate-400 mt-1">
          Department of Software Engineering, Daffodil International University
        </p>
      </div>
    </div>
  );
}
