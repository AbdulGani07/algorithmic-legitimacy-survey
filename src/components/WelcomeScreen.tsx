import React from 'react';
import { SURVEY_TITLE, SURVEY_SUBTITLE, SURVEY_ESTIMATED_TIME } from '../surveyConfig.ts';
import { BookOpen, ShieldCheck, Clock } from 'lucide-react';

interface WelcomeScreenProps {
  onNext: () => void;
  onAdminClick: () => void;
}

export default function WelcomeScreen({ onNext, onAdminClick }: WelcomeScreenProps) {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" id="welcome-card">
      <div className="bg-slate-900 text-white p-8 md:p-12 relative overflow-hidden">
        {/* Decorative backdrop glow */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-600 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-indigo-600 rounded-full blur-3xl opacity-20"></div>

        <div className="relative z-10">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-blue-200 mb-4 backdrop-blur-sm">
            Academic Research Study
          </span>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold tracking-tight leading-tight mb-4" id="survey-title">
            {SURVEY_TITLE}
          </h1>
          <p className="text-slate-300 font-sans text-sm md:text-base max-w-2xl leading-relaxed" id="survey-subtitle">
            {SURVEY_SUBTITLE}
          </p>
        </div>
      </div>

      <div className="p-8 md:p-12 space-y-8">
        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <Clock className="w-6 h-6 text-indigo-600 shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-gray-900">Duration</h3>
              <p className="text-xs text-gray-500 mt-1">{SURVEY_ESTIMATED_TIME}</p>
            </div>
          </div>
          <div className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-gray-900">Anonymity</h3>
              <p className="text-xs text-gray-500 mt-1">No names, emails, NIDs, or phone numbers are collected.</p>
            </div>
          </div>
          <div className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <BookOpen className="w-6 h-6 text-blue-600 shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-gray-900">Purpose</h3>
              <p className="text-xs text-gray-500 mt-1">Undergraduate thesis at Daffodil International University.</p>
            </div>
          </div>
        </div>

        {/* Participant statement */}
        <div className="prose prose-slate max-w-none text-sm md:text-base text-gray-600 space-y-4">
          <h2 className="text-lg font-display font-semibold text-gray-900 border-b border-gray-100 pb-2">Participant Information</h2>
          <p className="leading-relaxed">
            You are invited to participate in an undergraduate thesis conducted in the <strong>Department of Software Engineering at Daffodil International University</strong>.
          </p>
          <p className="leading-relaxed">
            This research examines how citizens evaluate government systems that use computer algorithms or artificial intelligence to assist public-sector decisions.
          </p>
          <p className="leading-relaxed">
            Your participation is completely voluntary. The questionnaire does not ask for your name, phone number, National Identity Card (NID) number, email address or any other directly identifying information. Your responses will be analysed only in aggregated and anonymised form.
          </p>
          <p className="leading-relaxed text-slate-500 italic">
            There are no right or wrong answers. Please provide your honest opinion. You may stop participating at any time before submitting the form by closing the questionnaire.
          </p>
        </div>

        {/* Navigation Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100 pt-8 mt-4">
          <button
            onClick={onAdminClick}
            className="text-xs font-mono text-slate-400 hover:text-slate-600 focus:underline transition-colors"
            id="admin-portal-link"
          >
            Researcher / Admin Portal
          </button>
          
          <button
            onClick={onNext}
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all text-center focus:ring-4 focus:ring-slate-200"
            id="btn-begin-survey"
          >
            Begin Survey
          </button>
        </div>
      </div>
    </div>
  );
}
