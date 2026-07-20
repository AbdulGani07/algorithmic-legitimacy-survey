import { ALL_ITEMS, COMPREHENSION_ANSWERS, LIKERT_MAP, SEM_INDICATOR_CODES } from './surveyConfig.ts';

/**
 * Generate a unique receipt code for a submitted survey session.
 * Pattern: AL-XXXX-XXXX
 */
export function generateReceiptCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing characters like O, I, 0, 1
  const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `AL-${part1}-${part2}`;
}

/**
 * Calculate standard deviation for straight-line detection
 */
export function calculateStraightLine(answers: { [code: string]: any }): boolean {
  const semValues: number[] = [];
  
  for (const code of SEM_INDICATOR_CODES) {
    const val = answers[code];
    if (val && typeof val === 'string') {
      const num = LIKERT_MAP[val];
      if (num !== undefined) {
        semValues.push(num);
      }
    }
  }

  if (semValues.length < 10) return false; // Not enough answers to flag

  // If standard deviation is 0, they selected the EXACT same value for all 40 SEM items
  const firstVal = semValues[0];
  const allSame = semValues.every(v => v === firstVal);
  return allSame;
}

/**
 * Compute Quality Indicators for a session
 */
export function computeQualityIndicators(answers: { [code: string]: any }, elapsedSeconds: number) {
  // 1. Comprehension Correct Count (0-2)
  let comprehensionCorrectCount = 0;
  if (answers['C1'] === COMPREHENSION_ANSWERS['C1']) comprehensionCorrectCount++;
  if (answers['C2'] === COMPREHENSION_ANSWERS['C2']) comprehensionCorrectCount++;

  const bothComprehensionIncorrect = comprehensionCorrectCount === 0 ? 1 : 0;

  // 2. Attention Check Passed (QC1 must equal 'Agree')
  let attentionCheckPassed: number | null = null;
  if (answers['QC1']) {
    attentionCheckPassed = answers['QC1'] === 'Agree' ? 1 : 0;
  }

  // 3. Straight Line Flag
  const straightLineFlag = calculateStraightLine(answers) ? 1 : 0;

  // 4. Speed Flag (disabled or threshold based)
  const configuredThreshold = Number.parseInt(process.env.SPEED_THRESHOLD_SECONDS || '180', 10);
  const speedThreshold = Number.isFinite(configuredThreshold) && configuredThreshold > 0 ? configuredThreshold : 180;
  const speedFlag = elapsedSeconds < speedThreshold ? 1 : 0;

  // 5. Missing Required Count
  let missingRequiredCount = 0;
  for (const item of ALL_ITEMS) {
    if (item.required && item.code !== 'A1' && item.code !== 'A2' && item.code !== 'A3') {
      const val = answers[item.code];
      if (!val || (Array.isArray(val) && val.length === 0)) {
        missingRequiredCount++;
      }
    }
  }

  const notesList: string[] = [];
  if (bothComprehensionIncorrect) notesList.push('Comprehension checks failed (both incorrect)');
  if (attentionCheckPassed === 0) notesList.push('Attention check (QC1) failed');
  if (straightLineFlag) notesList.push('Straight-line pattern detected');
  if (speedFlag) notesList.push(`Completed too quickly (${elapsedSeconds}s)`);

  return {
    comprehensionCorrectCount,
    bothComprehensionIncorrect,
    attentionCheckPassed,
    straightLineFlag,
    speedFlag,
    missingRequiredCount,
    qualityNotes: notesList.join('; ') || 'No quality flags'
  };
}

/**
 * Clean cell values for secure CSV rendering and injection prevention
 */
function escapeCSVValue(val: any): string {
  if (val === null || val === undefined) return '';
  let str = String(val).trim();
  
  // Escape quotes
  str = str.replace(/"/g, '""');

  // If it starts with spreadsheet formula symbols, escape them to prevent CSV injection
  if (['=', '+', '-', '@'].some(char => str.startsWith(char))) {
    str = `'${str}`;
  }

  return `"${str}"`;
}

/**
 * Generate CSV for survey responses
 */
export function generateResponsesCSV(responses: any[]): string {
  // Header Columns according to Section 10 of the spec
  const headers = [
    'response_id', 'receipt_code', 'survey_version', 'started_at', 'submitted_at', 'elapsed_seconds', 'completion_status',
    'A1', 'A2', 'A3', 'B1', 'B2',
    // B3 options split into binary columns
    'B3_nid', 'B3_epassport', 'B3_itax', 'B3_birth', 'B3_land', 'B3_recruitment', 'B3_scholarship', 'B3_social', 'B3_local', 'B3_other', 'B3_none', 'B3_notsure',
    'B4', 'B5', 'C1', 'C2',
    'PF1', 'PF2', 'PF3', 'PF4',
    'AC1', 'AC2', 'AC3', 'AC4',
    'TR1', 'TR2', 'TR3', 'TR4',
    'CT1', 'CT2', 'QC1', 'CT3', 'CT4',
    'AL1', 'AL2', 'AL3', 'AL4',
    'CI1', 'CI2', 'CI3', 'CI4',
    'IT1', 'IT2', 'IT3',
    'AF1', 'AF2', 'AF3',
    'O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8', 'O9', 'O10',
    'P1', 'P2',
    // Quality check variables at the end
    'C_correct_count', 'C_both_incorrect', 'QC1_pass', 'speed_flag', 'straight_line_flag', 'duplicate_signal', 'missing_required_count'
  ];

  const lines = [headers.join(',')];

  for (const resp of responses) {
    const answers = resp.answers || {};
    const b3Options = answers['B3'] || [];

    const row: string[] = [
      escapeCSVValue(resp.id),
      escapeCSVValue(resp.receipt_code),
      escapeCSVValue(resp.version_key),
      escapeCSVValue(resp.started_at),
      escapeCSVValue(resp.submitted_at),
      escapeCSVValue(resp.elapsed_seconds),
      escapeCSVValue(resp.status),
      // A1-A3
      escapeCSVValue(answers['A1']),
      escapeCSVValue(answers['A2']),
      escapeCSVValue(answers['A3']),
      // B1-B2
      escapeCSVValue(answers['B1']),
      escapeCSVValue(answers['B2']),
      // B3 Binaries
      escapeCSVValue(b3Options.includes('National Identity Card service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('e-Passport service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Income-tax or e-return service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Birth-registration service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Land-record or land-related service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Government recruitment or examination portal') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Government scholarship or education service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Social-protection or public-benefit service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Local-government online service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('Other digital government service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('I have not used any such service') ? 1 : 0),
      escapeCSVValue(b3Options.includes('I am not sure') ? 1 : 0),
      // B4-B5, C1-C2
      escapeCSVValue(answers['B4']),
      escapeCSVValue(answers['B5']),
      escapeCSVValue(answers['C1']),
      escapeCSVValue(answers['C2']),
      // Likert 1-5 maps for core and control variables
      ...['PF1', 'PF2', 'PF3', 'PF4',
          'AC1', 'AC2', 'AC3', 'AC4',
          'TR1', 'TR2', 'TR3', 'TR4',
          'CT1', 'CT2', 'QC1', 'CT3', 'CT4',
          'AL1', 'AL2', 'AL3', 'AL4',
          'CI1', 'CI2', 'CI3', 'CI4',
          'IT1', 'IT2', 'IT3',
          'AF1', 'AF2', 'AF3'].map(code => {
            const raw = answers[code];
            return escapeCSVValue(raw ? (LIKERT_MAP[raw] || raw) : '');
          }),
      // Demographics
      escapeCSVValue(answers['O1']),
      escapeCSVValue(answers['O2']),
      escapeCSVValue(answers['O3']),
      escapeCSVValue(answers['O4']),
      escapeCSVValue(answers['O5']),
      escapeCSVValue(answers['O6']),
      escapeCSVValue(answers['O7']),
      escapeCSVValue(answers['O8']),
      escapeCSVValue(answers['O9']),
      escapeCSVValue(answers['O10']),
      // Open comment textareas
      escapeCSVValue(answers['P1']),
      escapeCSVValue(answers['P2']),
      // Quality metrics
      escapeCSVValue(resp.comprehension_correct_count),
      escapeCSVValue(resp.both_comprehension_incorrect),
      escapeCSVValue(resp.attention_check_passed),
      escapeCSVValue(resp.speed_flag),
      escapeCSVValue(resp.straight_line_flag),
      escapeCSVValue(resp.duplicate_signal),
      escapeCSVValue(resp.missing_required_count)
    ];

    lines.push(row.join(','));
  }

  return lines.join('\n');
}

/**
 * Generate CSV for Quality indicators
 */
export function generateQualityCSV(responses: any[]): string {
  const headers = [
    'response_id', 'receipt_code', 'elapsed_seconds', 'status',
    'C_correct_count', 'C_both_incorrect', 'QC1_pass', 'speed_flag', 'straight_line_flag', 'duplicate_signal', 'missing_required_count', 'quality_notes'
  ];

  const lines = [headers.join(',')];

  for (const resp of responses) {
    const row = [
      escapeCSVValue(resp.id),
      escapeCSVValue(resp.receipt_code),
      escapeCSVValue(resp.elapsed_seconds),
      escapeCSVValue(resp.status),
      escapeCSVValue(resp.comprehension_correct_count),
      escapeCSVValue(resp.both_comprehension_incorrect),
      escapeCSVValue(resp.attention_check_passed),
      escapeCSVValue(resp.speed_flag),
      escapeCSVValue(resp.straight_line_flag),
      escapeCSVValue(resp.duplicate_signal),
      escapeCSVValue(resp.missing_required_count),
      escapeCSVValue(resp.quality_notes)
    ];
    lines.push(row.join(','));
  }

  return lines.join('\n');
}

/**
 * Generate Data Dictionary CSV
 */
export function generateDataDictionaryCSV(): string {
  const headers = ['column_code', 'exact_wording', 'response_type', 'allowed_values', 'construct_metadata', 'required_status', 'researcher_notes'];
  const lines = [headers.join(',')];

  for (const item of ALL_ITEMS) {
    const allowedValues = item.options ? item.options.join('; ') : 'Any string text';
    let notes = '';
    if (item.construct === 'Eligibility') notes = 'Used for screening-event branching';
    if (item.construct === 'AttentionCheck') notes = 'Used to screen automated bots/unattentive users';
    if (item.construct === 'Comprehension') notes = 'Used for response quality scoring';

    const row = [
      escapeCSVValue(item.code),
      escapeCSVValue(item.text),
      escapeCSVValue(item.type),
      escapeCSVValue(allowedValues),
      escapeCSVValue(item.construct || 'Control'),
      escapeCSVValue(item.required ? 'Required' : 'Optional'),
      escapeCSVValue(notes || 'Used for SEM-ANN construct mapping')
    ];
    lines.push(row.join(','));
  }

  return lines.join('\n');
}
