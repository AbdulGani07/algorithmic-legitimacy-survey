import React, { useState } from 'react';
import { ClipboardCheck, Edit2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { SECTIONS, ALL_ITEMS } from '../surveyConfig.ts';

interface ReviewSubmitScreenProps {
  answers: { [code: string]: any };
  onNavigateToStep: (step: string) => void;
  onSubmit: () => Promise<void>;
  onBack: () => void;
}

interface SectionStatus {
  name: string;
  stepCode: string;
  complete: boolean;
  unansweredCount: number;
}

export default function ReviewSubmitScreen({ answers, onNavigateToStep, onSubmit, onBack }: ReviewSubmitScreenProps) {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Evaluate completion per section
  const checkSectionStatus = (): SectionStatus[] => {
    const statusList: SectionStatus[] = [
      {
        name: 'Section B: Background Knowledge',
        stepCode: 'B',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Section C: Scenario Comprehension',
        stepCode: 'C',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Part 1: Fairness, Accountability & Technical Reliability',
        stepCode: 'D-F',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Part 2: Citizen Trust',
        stepCode: 'G',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Part 3: Algorithmic Legitimacy',
        stepCode: 'H',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Part 4: Compliance Intention',
        stepCode: 'I',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Part 5: Institutional Trust & AI Familiarity',
        stepCode: 'J-K',
        complete: true,
        unansweredCount: 0
      },
      {
        name: 'Section O: Demographics',
        stepCode: 'O',
        complete: true,
        unansweredCount: 0
      }
    ];

    // Evaluate background items (B1-B5)
    const bItems = ALL_ITEMS.filter(item => item.code.startsWith('B') && item.required);
    for (const item of bItems) {
      const val = answers[item.code];
      if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
        statusList[0].complete = false;
        statusList[0].unansweredCount++;
      }
    }

    // Evaluate comprehension items (C1-C2)
    const cItems = ALL_ITEMS.filter(item => item.code.startsWith('C') && item.required);
    for (const item of cItems) {
      const val = answers[item.code];
      if (!val) {
        statusList[1].complete = false;
        statusList[1].unansweredCount++;
      }
    }

    // Evaluate Likert scales
    const evaluationMap: { [step: string]: string[] } = {
      'D-F': ['PF', 'AC', 'TR'],
      'G': ['CT', 'QC1'],
      'H': ['AL'],
      'I': ['CI'],
      'J-K': ['IT', 'AF']
    };

    statusList.forEach((stat) => {
      const codes = evaluationMap[stat.stepCode];
      if (codes) {
        const matchingItems = ALL_ITEMS.filter(item => {
          if (item.code === 'QC1') return codes.includes('QC1');
          return codes.some(prefix => item.code.startsWith(prefix)) && item.required;
        });

        for (const item of matchingItems) {
          const val = answers[item.code];
          if (!val) {
            stat.complete = false;
            stat.unansweredCount++;
          }
        }
      }
    });

    // Evaluate demographics (O1-O10)
    const oItems = ALL_ITEMS.filter(item => item.code.startsWith('O') && item.required);
    for (const item of oItems) {
      const val = answers[item.code];
      if (!val) {
        statusList[7].complete = false;
        statusList[7].unansweredCount++;
      }
    }

    return statusList;
  };

  const sections = checkSectionStatus();
  const allSectionsComplete = sections.every(s => s.complete);

  const handleFinalSubmit = async () => {
    if (!allSectionsComplete) {
      setError('Please resolve all incomplete required sections before submitting.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await onSubmit();
    } catch (err: any) {
      setSubmitting(false);
      setError(err.message || 'Submission failed. Please check your network connection.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" id="review-card">
      <div className="p-6 md:p-10 border-b border-gray-100">
        <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 flex items-center gap-3">
          <ClipboardCheck className="w-6 h-6 text-indigo-600" />
          Review and Submit
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Review your completion log. You can navigate back to any section to modify responses.
        </p>
      </div>

      <div className="p-6 md:p-10 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium" id="review-error">
            {error}
          </div>
        )}

        <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl overflow-hidden bg-slate-50/50">
          {sections.map((sec) => (
            <div key={sec.name} className="flex items-center justify-between p-4 sm:p-5" id={`review-row-${sec.stepCode}`}>
              <div className="space-y-1 pr-4">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{sec.name}</p>
                {sec.complete ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> All required items complete
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500">
                    <AlertCircle className="w-3.5 h-3.5" /> {sec.unansweredCount} required item(s) outstanding
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigateToStep(sec.stepCode)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-white border border-gray-200 hover:border-gray-300 rounded-lg shadow-sm transition-all shrink-0 cursor-pointer"
                id={`btn-edit-section-${sec.stepCode}`}
              >
                <Edit2 className="w-3 h-3" />
                Edit
              </button>
            </div>
          ))}
        </div>

        {/* Informational privacy confirmation card */}
        <div className="bg-slate-900 text-slate-300 rounded-2xl p-6 border border-slate-800 space-y-2 mt-2">
          <h3 className="text-sm font-semibold text-white font-display">Anonymity & Consent Commitment</h3>
          <p className="text-xs leading-relaxed text-slate-400">
            By clicking the submit button, your responses will be immutably recorded. No private trackers, IPs, National Identity Card records, or personal contact entries are linked. Analysis is completely aggregated.
          </p>
        </div>

        {/* Navigation Action */}
        <div className="flex justify-between items-center border-t border-gray-100 pt-8 mt-4">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
            id="btn-review-back"
          >
            Back
          </button>
          
          <button
            type="button"
            onClick={handleFinalSubmit}
            disabled={submitting || !allSectionsComplete}
            className={`px-8 py-4.5 rounded-xl text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer focus:ring-4 ${
              allSectionsComplete && !submitting
                ? 'bg-slate-900 hover:bg-slate-800 focus:ring-slate-200'
                : 'bg-gray-300 cursor-not-allowed shadow-none'
            }`}
            id="btn-submit-questionnaire"
          >
            {submitting ? 'Submitting Responses...' : 'Submit Questionnaire'}
          </button>
        </div>
      </div>
    </div>
  );
}
