import { QuestionnaireSection } from './types';

export const SURVEY_VERSION_KEY = 'alg-legitimacy-reduced-v2';
export const SURVEY_TITLE = 'Determinants of Algorithmic Legitimacy in AI-Driven Governance: A Hybrid SEM–ANN Analysis of Citizen Trust and Compliance';
export const SURVEY_SUBTITLE = 'Citizen Evaluation of an Algorithm-Assisted Government Decision System in Bangladesh';
export const SURVEY_ESTIMATED_TIME = 'Approximately 8–10 minutes.';

export const LIKERT_OPTIONS = [
  'Strongly disagree',
  'Disagree',
  'Neither agree nor disagree',
  'Agree',
  'Strongly agree'
];

export const LIKERT_MAP: { [label: string]: number } = {
  'Strongly disagree': 1,
  'Disagree': 2,
  'Neither agree nor disagree': 3,
  'Agree': 4,
  'Strongly agree': 5
};

export function isValidConfiguredAnswer(item: QuestionnaireSection['items'][number], value: unknown): boolean {
  if (item.type === 'multi') {
    return Array.isArray(value)
      && value.every(option => typeof option === 'string' && item.options?.includes(option));
  }

  if (typeof value !== 'string') return false;
  if (item.options) return item.options.includes(value);
  return value.length <= 5000;
}

export const SECTIONS: QuestionnaireSection[] = [
  {
    id: 'A',
    title: 'Section A: Participant Information and Consent',
    instructions: `You are invited to participate in an undergraduate thesis conducted in the Department of Software Engineering at Daffodil International University.
This research examines how citizens evaluate government systems that use algorithms or artificial intelligence to assist public-sector decisions.
Your participation is voluntary. The questionnaire does not ask for your name, phone number, National Identity Card number, email address or any other directly identifying information. Your responses will be analysed only in aggregated and anonymised form.
There are no right or wrong answers. Please provide your honest opinion. You may stop participating at any time before submitting the form by closing the questionnaire.
The survey takes approximately 8–10 minutes.`,
    items: [
      {
        code: 'A1',
        type: 'single',
        text: 'Are you 18 years of age or older?',
        options: ['Yes', 'No'],
        required: true,
        construct: 'Eligibility'
      },
      {
        code: 'A2',
        type: 'single',
        text: 'Are you currently a Bangladeshi citizen or a person ordinarily residing in Bangladesh?',
        options: ['Yes', 'No'],
        required: true,
        construct: 'Eligibility'
      },
      {
        code: 'A3',
        type: 'single',
        text: 'I have read the information above, understand the purpose of the research and voluntarily agree to participate.',
        options: ['Yes, I consent to participate', 'No, I do not consent'],
        required: true,
        construct: 'Consent'
      }
    ]
  },
  {
    id: 'B',
    title: 'Section B: Background Knowledge and Digital-Service Experience',
    items: [
      {
        code: 'B1',
        type: 'single',
        text: 'Have you ever used a digital government service in Bangladesh?',
        description: 'Examples include e-passport application, NID services, online income-tax filing, land-record services, government scholarships, online birth-registration, recruitment/exam portals, social-protection/public-benefit apps.',
        options: ['Yes', 'No', 'Not sure'],
        required: true,
        construct: 'Background'
      },
      {
        code: 'B2',
        type: 'single',
        text: 'During the past 12 months, approximately how often have you used digital government services?',
        options: [
          'Never',
          'Once',
          'Two or three times',
          'Four to six times',
          'More than six times'
        ],
        required: true,
        construct: 'Background'
      },
      {
        code: 'B3',
        type: 'multi',
        text: 'Which digital government services have you used? Select all that apply.',
        options: [
          'National Identity Card service',
          'e-Passport service',
          'Income-tax or e-return service',
          'Birth-registration service',
          'Land-record or land-related service',
          'Government recruitment or examination portal',
          'Government scholarship or education service',
          'Social-protection or public-benefit service',
          'Local-government online service',
          'Other digital government service',
          'I have not used any such service',
          'I am not sure'
        ],
        required: true,
        construct: 'Background'
      },
      {
        code: 'B4',
        type: 'single',
        text: 'Have you ever received a result, recommendation, eligibility decision, score or status from a digital system without clearly knowing how the result was generated?',
        options: ['Yes', 'No', 'Not sure'],
        required: true,
        construct: 'Background'
      },
      {
        code: 'B5',
        type: 'single',
        text: 'Before participating in this study, how familiar were you with artificial intelligence or algorithmic decision-making?',
        options: [
          'Not at all familiar',
          'Slightly familiar',
          'Moderately familiar',
          'Very familiar',
          'Extremely familiar'
        ],
        required: true,
        construct: 'Background'
      }
    ]
  },
  {
    id: 'C',
    title: 'Section C: Standardized Research Scenario',
    instructions: `Imagine that the Government of Bangladesh introduces an Algorithm-Assisted Public Scholarship Decision System.
The system evaluates applications for a government education scholarship. It processes information submitted by applicants, such as academic results, household financial information, educational background and other eligibility-related records.
The computer system produces an eligibility score and recommends whether an applicant should receive the scholarship. A responsible government officer then uses this recommendation when making the final decision.
The system may influence decisions that have an important effect on applicants. However, the scenario does not tell you whether the system is transparent, fair, accurate, accountable or secure. The following questions ask for your assessment of how such a system should be evaluated and whether you would accept its use.
For the remainder of the questionnaire, the phrase “the system” refers only to this Algorithm-Assisted Public Scholarship Decision System.

Simple definition:
In this questionnaire, an algorithm-assisted system means computer software that processes data according to programmed rules or statistical models and provides a recommendation or score that influences a government decision.
It does not mean that the computer acts entirely without human involvement.`,
    items: [
      {
        code: 'C1',
        type: 'single',
        text: 'What is the system used for?',
        options: [
          'Recommending eligibility for a government scholarship',
          'Issuing passports',
          'Collecting income tax',
          'Providing medical treatment',
          'Not sure'
        ],
        required: true,
        construct: 'Comprehension'
      },
      {
        code: 'C2',
        type: 'single',
        text: 'Who makes the final decision in the scenario?',
        options: [
          'The computer system alone',
          'A government officer using the system’s recommendation',
          'The scholarship applicant',
          'A private company',
          'Not sure'
        ],
        required: true,
        construct: 'Comprehension'
      }
    ]
  },
  {
    id: 'D',
    title: 'Section D: Perceived Procedural Fairness',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'PF1', type: 'single', text: 'The system would apply the same eligibility criteria to applicants in similar circumstances.', options: LIKERT_OPTIONS, required: true, construct: 'Fairness' },
      { code: 'PF2', type: 'single', text: 'The system would assess applicants without favouring people because of their social, economic, political or personal connections.', options: LIKERT_OPTIONS, required: true, construct: 'Fairness' },
      { code: 'PF3', type: 'single', text: 'The information used by the system would be relevant to scholarship eligibility.', options: LIKERT_OPTIONS, required: true, construct: 'Fairness' },
      { code: 'PF4', type: 'single', text: 'The system would give applicants from different backgrounds an equal opportunity to be assessed fairly.', options: LIKERT_OPTIONS, required: true, construct: 'Fairness' }
    ]
  },
  {
    id: 'E',
    title: 'Section E: Accountability and Contestability',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'AC1', type: 'single', text: 'A clearly identified government authority would remain responsible for decisions supported by the system.', options: LIKERT_OPTIONS, required: true, construct: 'Accountability' },
      { code: 'AC2', type: 'single', text: 'Applicants would be able to receive an understandable explanation of a decision.', options: LIKERT_OPTIONS, required: true, construct: 'Accountability' },
      { code: 'AC3', type: 'single', text: 'Applicants would have access to a practical process for questioning or appealing a decision.', options: LIKERT_OPTIONS, required: true, construct: 'Accountability' },
      { code: 'AC4', type: 'single', text: 'Incorrect information or harmful errors affecting a decision could be corrected through an official process.', options: LIKERT_OPTIONS, required: true, construct: 'Accountability' }
    ]
  },
  {
    id: 'F',
    title: 'Section F: Perceived Technical Reliability',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'TR1', type: 'single', text: 'The system would produce recommendations that correctly reflect the official scholarship criteria.', options: LIKERT_OPTIONS, required: true, construct: 'TechnicalReliability' },
      { code: 'TR2', type: 'single', text: 'The system would produce consistent recommendations for applicants with similar relevant information.', options: LIKERT_OPTIONS, required: true, construct: 'TechnicalReliability' },
      { code: 'TR3', type: 'single', text: 'The system would be thoroughly tested before being used for actual scholarship decisions.', options: LIKERT_OPTIONS, required: true, construct: 'TechnicalReliability' },
      { code: 'TR4', type: 'single', text: 'The system’s performance and errors would be regularly monitored after deployment.', options: LIKERT_OPTIONS, required: true, construct: 'TechnicalReliability' }
    ]
  },
  {
    id: 'G',
    title: 'Section G: Citizen Trust',
    instructions: 'Before answering, imagine that the system has been implemented with the characteristics you have evaluated above. Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'CT1', type: 'single', text: 'I would feel confident relying on the system’s recommendation as one input to the scholarship decision.', options: LIKERT_OPTIONS, required: true, construct: 'Trust' },
      { code: 'CT2', type: 'single', text: 'I would expect the system to perform its intended role dependably.', options: LIKERT_OPTIONS, required: true, construct: 'Trust' },
      { code: 'QC1', type: 'single', text: 'To show that you are reading the statements carefully, please select Agree for this item.', options: LIKERT_OPTIONS, required: true, construct: 'AttentionCheck' },
      { code: 'CT3', type: 'single', text: 'I would be willing to rely on the system when it is used with appropriate human oversight.', options: LIKERT_OPTIONS, required: true, construct: 'Trust' },
      { code: 'CT4', type: 'single', text: 'Overall, I would have confidence in the system’s competence and integrity.', options: LIKERT_OPTIONS, required: true, construct: 'Trust' }
    ]
  },
  {
    id: 'H',
    title: 'Section H: Algorithmic Legitimacy',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'AL1', type: 'single', text: 'It would be appropriate for this system to contribute to government scholarship decisions.', options: LIKERT_OPTIONS, required: true, construct: 'Legitimacy' },
      { code: 'AL2', type: 'single', text: 'The system could have a rightful role in supporting scholarship decisions.', options: LIKERT_OPTIONS, required: true, construct: 'Legitimacy' },
      { code: 'AL3', type: 'single', text: 'The government would be justified in using the system while remaining responsible for the final decision.', options: LIKERT_OPTIONS, required: true, construct: 'Legitimacy' },
      { code: 'AL4', type: 'single', text: 'A decision supported by the system could be legitimate when the process follows publicly accepted rules and safeguards.', options: LIKERT_OPTIONS, required: true, construct: 'Legitimacy' }
    ]
  },
  {
    id: 'I',
    title: 'Section I: Compliance Intention',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'CI1', type: 'single', text: 'I would follow the official procedures required when applying through the system.', options: LIKERT_OPTIONS, required: true, construct: 'Compliance' },
      { code: 'CI2', type: 'single', text: 'I would provide accurate information when submitting an application through the system.', options: LIKERT_OPTIONS, required: true, construct: 'Compliance' },
      { code: 'CI3', type: 'single', text: 'I would use official review or appeal procedures rather than attempting to bypass the system.', options: LIKERT_OPTIONS, required: true, construct: 'Compliance' },
      { code: 'CI4', type: 'single', text: 'I would comply with the final decision after the available explanation and lawful review procedures had been completed.', options: LIKERT_OPTIONS, required: true, construct: 'Compliance' }
    ]
  },
  {
    id: 'J',
    title: 'Section J: Institutional Trust Control Variable',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'IT1', type: 'single', text: 'I generally expect government institutions in Bangladesh to administer public services responsibly.', options: LIKERT_OPTIONS, required: true, construct: 'InstitutionalTrust' },
      { code: 'IT2', type: 'single', text: 'I generally have confidence in the competence of government institutions that provide digital public services.', options: LIKERT_OPTIONS, required: true, construct: 'InstitutionalTrust' },
      { code: 'IT3', type: 'single', text: 'I generally believe government authorities can be held answerable for mistakes in public-service decisions.', options: LIKERT_OPTIONS, required: true, construct: 'InstitutionalTrust' }
    ]
  },
  {
    id: 'K',
    title: 'Section K: AI Familiarity',
    instructions: 'Please indicate how strongly you agree or disagree with each statement.',
    items: [
      { code: 'AF1', type: 'single', text: 'I understand the basic idea of how computer systems use information to produce recommendations.', options: LIKERT_OPTIONS, required: true, construct: 'AIFamiliarity' },
      { code: 'AF2', type: 'single', text: 'I can distinguish an ordinary online form from a system that automatically evaluates submitted information.', options: LIKERT_OPTIONS, required: true, construct: 'AIFamiliarity' },
      { code: 'AF3', type: 'single', text: 'I am familiar with some benefits and risks of using algorithms or AI in public services.', options: LIKERT_OPTIONS, required: true, construct: 'AIFamiliarity' }
    ]
  },
  {
    id: 'O',
    title: 'Section O: Demographic Information',
    instructions: 'Please provide some information about yourself. All responses are confidential and used only in aggregated form.',
    items: [
      {
        code: 'O1',
        type: 'single',
        text: 'Gender',
        options: ['Male', 'Female', 'Another identity', 'Prefer not to say'],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O2',
        type: 'single',
        text: 'Age group',
        options: ['18–24', '25–34', '35–44', '45–54', '55 or above'],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O3',
        type: 'single',
        text: 'Highest education level completed',
        options: [
          'Below SSC or equivalent',
          'SSC or equivalent',
          'HSC or equivalent',
          'Diploma',
          'Bachelor’s degree or equivalent',
          'Master’s degree or equivalent',
          'MPhil, PhD or equivalent',
          'Prefer not to say'
        ],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O4',
        type: 'single',
        text: 'Current student status',
        options: ['Full-time student', 'Part-time student', 'Not currently a student', 'Prefer not to say'],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O5',
        type: 'single',
        text: 'Current occupation',
        options: [
          'Student',
          'Government or public-sector employee',
          'Private-sector employee',
          'Self-employed or business owner',
          'Teacher, researcher or academic',
          'Non-governmental or development-sector employee',
          'Homemaker',
          'Unemployed and seeking work',
          'Retired',
          'Other',
          'Prefer not to say'
        ],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O6',
        type: 'single',
        text: 'Area of residence',
        options: ['Rural area', 'Upazila or small town', 'District-level urban area', 'City corporation or major metropolitan area', 'Prefer not to say'],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O7',
        type: 'single',
        text: 'Administrative division',
        options: ['Barishal', 'Chattogram', 'Dhaka', 'Khulna', 'Mymensingh', 'Rajshahi', 'Rangpur', 'Sylhet', 'Prefer not to say'],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O8',
        type: 'single',
        text: 'Internet-use frequency',
        options: [
          'Less than once a week',
          'Several times a week',
          'About once a day',
          'Several times a day',
          'Almost continuously throughout the day'
        ],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O9',
        type: 'single',
        text: 'Personal experience with the scholarship process',
        description: 'Have you or an immediate family member ever applied for a government scholarship or education benefit?',
        options: ['Yes', 'No', 'Not sure', 'Prefer not to say'],
        required: true,
        construct: 'Demographic'
      },
      {
        code: 'O10',
        type: 'single',
        text: 'Public-sector experience',
        description: 'Have you ever worked in a government or public-sector institution?',
        options: ['Yes, currently', 'Yes, previously', 'No', 'Prefer not to say'],
        required: true,
        construct: 'Demographic'
      }
    ]
  },
  {
    id: 'P',
    title: 'Section P: Optional Open-Ended Questions',
    instructions: 'These questions are completely optional. Your comments will help us understand your perspective in more depth.',
    items: [
      {
        code: 'P1',
        type: 'text',
        text: 'What is your greatest concern about using an algorithm-assisted system for government scholarship decisions?',
        required: false,
        construct: 'Qualitative'
      },
      {
        code: 'P2',
        type: 'text',
        text: 'What feature would make you more willing to trust such a system?',
        required: false,
        construct: 'Qualitative'
      }
    ]
  }
];

// Flat array of all questionnaire items (exactly 53 displayed items)
export const ALL_ITEMS = SECTIONS.reduce<any[]>((acc, section) => {
  return [...acc, ...section.items];
}, []);

// Compute exact count for regression tests (53 items total)
export const TOTAL_ITEMS_COUNT = ALL_ITEMS.length;

// Ensure exactly 24 main SEM indicator items
export const SEM_INDICATOR_CODES = [
  'PF1', 'PF2', 'PF3', 'PF4',
  'AC1', 'AC2', 'AC3', 'AC4',
  'TR1', 'TR2', 'TR3', 'TR4',
  'CT1', 'CT2', 'CT3', 'CT4',
  'AL1', 'AL2', 'AL3', 'AL4',
  'CI1', 'CI2', 'CI3', 'CI4'
];

export const COMPREHENSION_ANSWERS: { [code: string]: string } = {
  C1: 'Recommending eligibility for a government scholarship',
  C2: 'A government officer using the system’s recommendation'
};

/**
 * Checks if B3 options have invalid combination
 */
export const checkB3Validity = (selectedOptions: string[]): boolean => {
  if (selectedOptions.length === 0) return false;
  const exclusiveOptions = ['I have not used any such service', 'I am not sure'];
  const hasExclusive = selectedOptions.some(o => exclusiveOptions.includes(o));
  if (hasExclusive && selectedOptions.length > 1) {
    return false;
  }
  return true;
};
