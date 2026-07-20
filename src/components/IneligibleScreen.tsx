import React from 'react';
import { ShieldAlert, LogOut } from 'lucide-react';
import { SURVEY_TITLE } from '../surveyConfig.ts';

interface IneligibleScreenProps {
  reason: string;
  onRestart: () => void;
}

export default function IneligibleScreen({ reason, onRestart }: IneligibleScreenProps) {
  let displayTitle = 'Survey Exit';
  let displayMessage = 'Thank you for your time. Based on your answers, you are not eligible to participate in this study, or you have chosen not to consent.';

  if (reason === 'under_18') {
    displayTitle = 'Ineligible: Age Requirement';
    displayMessage = 'Thank you for your interest. Participants in this study must be 18 years of age or older. Therefore, you cannot proceed with the questionnaire.';
  } else if (reason === 'outside_bangladesh') {
    displayTitle = 'Ineligible: Residency Requirement';
    displayMessage = 'Thank you for your interest. This research study focuses specifically on individuals currently residing in Bangladesh or holding Bangladeshi citizenship. Therefore, you cannot proceed with the questionnaire.';
  } else if (reason === 'declined_consent') {
    displayTitle = 'Participation Declined';
    displayMessage = 'You have chosen not to provide consent. We completely respect your decision and thank you for taking the time to read the study overview. No information has been collected.';
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 text-center" id="ineligible-card">
      <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
        <ShieldAlert className="w-8 h-8 text-amber-600" />
      </div>

      <h1 className="text-xl md:text-2xl font-display font-bold text-gray-900 mb-4" id="ineligible-title">
        {displayTitle}
      </h1>
      
      <p className="text-slate-500 font-sans text-sm md:text-base leading-relaxed mb-8" id="ineligible-description">
        {displayMessage}
      </p>

      <div className="border-t border-gray-100 pt-6 space-y-4">
        <p className="text-xs font-medium text-slate-400 font-display">
          {SURVEY_TITLE}
        </p>
        
        <button
          onClick={onRestart}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
          id="btn-ineligible-restart"
        >
          <LogOut className="w-4 h-4 rotate-180" />
          Return to Welcome Page
        </button>
      </div>
    </div>
  );
}
