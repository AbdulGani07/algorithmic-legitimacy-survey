/**
 * TypeScript Types for Algorithmic Legitimacy Survey Web Application
 */

export interface QuestionnaireItem {
  code: string;
  type: 'single' | 'multi' | 'text';
  text: string;
  description?: string; // Standardized guidance or note (not visible to respondent)
  options?: string[];
  required: boolean;
  construct?: string; // e.g. "Transparency", "Fairness"
}

export interface QuestionnaireSection {
  id: string;
  title: string;
  subtitle?: string;
  instructions?: string;
  items: QuestionnaireItem[];
}

export interface SurveyAnswers {
  [questionCode: string]: string | string[];
}

export interface EligibilityData {
  A1: string; // "Yes" | "No"
  A2: string; // "Yes" | "No"
  A3: string; // "Yes, I consent to participate" | "No, I do not consent"
}

export interface ResponseSession {
  id: string;
  surveyVersionId: string;
  status: 'in_progress' | 'submitted' | 'withdrawn' | 'expired';
  startedAt: string;
  lastActivityAt: string;
  submittedAt?: string;
  elapsedSeconds?: number;
  receiptCode?: string;
  completionPercent: number;
  currentStep: string;
  duplicateSignal: boolean;
}

export interface AnswerRow {
  questionCode: string;
  valueText: string | null;
  valueNumber: number | null;
}

export interface MultiSelectAnswerRow {
  questionCode: string;
  optionValue: string;
}

export interface QualityMetadata {
  responseSessionId: string;
  comprehensionCorrectCount: number; // 0-2
  bothComprehensionIncorrect: boolean;
  attentionCheckPassed: boolean | null; // null if not answered yet, or boolean
  straightLineFlag: boolean;
  speedFlag: boolean;
  missingRequiredCount: number;
  qualityNotes?: string;
}

export interface AdminStats {
  started: number;
  submitted: number;
  withdrawnOrExpired: number;
  completionRate: number; // percentage
  medianCompletionTime: number; // in seconds
  comprehensionBothIncorrect: number;
  attentionCheckFailed: number;
  straightLiningFlagged: number;
  duplicateSignalFlagged: number;
  speedFlagged: number;
  submissionsByDate: { date: string; count: number }[];
}

export interface PaginatedResponses {
  responses: Array<{
    id: string;
    receiptCode: string;
    status: string;
    startedAt: string;
    submittedAt: string | null;
    elapsedSeconds: number | null;
    completionPercent: number;
    quality: QualityMetadata | null;
  }>;
  total: number;
  page: number;
  limit: number;
}
