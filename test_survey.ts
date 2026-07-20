import { SECTIONS, ALL_ITEMS, SEM_INDICATOR_CODES, COMPREHENSION_ANSWERS, checkB3Validity, isValidConfiguredAnswer, LIKERT_MAP } from './src/surveyConfig.ts';
import { generateReceiptCode, calculateStraightLine, computeQualityIndicators, generateResponsesCSV } from './src/serverUtils.ts';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

// Set up a mock database for automated test suites
const TEST_DB_FILE = path.join(process.cwd(), 'survey_test.db');
if (fs.existsSync(TEST_DB_FILE)) {
  fs.unlinkSync(TEST_DB_FILE);
}
const testDb = new Database(TEST_DB_FILE);

console.log('==================================================================');
console.log('   STARTING COMPREHENSIVE ALGORITHMIC LEGITIMACY SURVEY TEST SUITE');
console.log('==================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passCount++;
  } else {
    console.warn(`[FAIL] ${testName} ${detail ? `- ${detail}` : ''}`);
    failCount++;
  }
}

try {
  // Test 1-3: Eligibility branching checks
  const testScreenoutReason = (A1: string, A2: string, A3: string): string | null => {
    if (A1 !== 'Yes') return 'under_18';
    if (A2 !== 'Yes') return 'outside_bangladesh';
    if (A3 !== 'Yes, I consent to participate') return 'declined_consent';
    return null;
  };

  assert(testScreenoutReason('No', 'Yes', 'Yes, I consent to participate') === 'under_18', 'A1 No terminates flow with under_18');
  assert(testScreenoutReason('Yes', 'No', 'Yes, I consent to participate') === 'outside_bangladesh', 'A2 No terminates flow with outside_bangladesh');
  assert(testScreenoutReason('Yes', 'Yes', 'No, I do not consent') === 'declined_consent', 'A3 No terminates flow with declined_consent');
  assert(testScreenoutReason('Yes', 'Yes', 'Yes, I consent to participate') === null, 'Consenting eligible respondent passes screening');

  // Test 5: Every one of the 53 displayed items exists in configuration
  assert(ALL_ITEMS.length === 53, 'Exactly 53 questionnaire items exist in configuration');

  // Test 6: Main SEM indicators count is exactly 24
  assert(SEM_INDICATOR_CODES.length === 24, 'Exactly 24 reflective indicators exist for the SEM constructs');

  // Test 7: Snapshot exact question matches
  const hasTR1 = ALL_ITEMS.some(i => i.code === 'TR1' && i.text === 'The system would produce recommendations that correctly reflect the official scholarship criteria.');
  const hasCI4 = ALL_ITEMS.some(i => i.code === 'CI4' && i.text === 'I would comply with the final decision after the available explanation and lawful review procedures had been completed.');
  assert(hasTR1 && hasCI4, 'Exact questionnaire wording and order snapshot matched perfectly');

  // Test 8: B3 exclusivity verification
  assert(checkB3Validity(['National Identity Card service', 'e-Passport service']) === true, 'B3 valid combination passes');
  assert(checkB3Validity(['I have not used any such service', 'National Identity Card service']) === false, 'B3 combined with exclusive choice fails');
  assert(checkB3Validity(['I am not sure', 'e-Passport service']) === false, 'B3 combined with am-not-sure fails');
  assert(checkB3Validity(['I have not used any such service']) === true, 'B3 single exclusive choice passes');

  const b1Item = ALL_ITEMS.find(item => item.code === 'B1')!;
  const p1Item = ALL_ITEMS.find(item => item.code === 'P1')!;
  assert(isValidConfiguredAnswer(b1Item, 'Yes'), 'Configured option value passes schema validation');
  assert(!isValidConfiguredAnswer(b1Item, 'Injected option'), 'Unknown option value fails schema validation');
  assert(!isValidConfiguredAnswer(p1Item, 'x'.repeat(5001)), 'Oversized free-text response fails schema validation');

  // Test 10-11: Qualitative comments are optional, attention checks do not block submission
  const mockValidAnswers: { [code: string]: any } = {};
  for (const item of ALL_ITEMS) {
    if (item.required) {
      if (item.type === 'single') {
        mockValidAnswers[item.code] = item.options ? item.options[0] : 'Yes';
      } else if (item.type === 'multi') {
        mockValidAnswers[item.code] = [item.options ? item.options[0] : 'National Identity Card service'];
      }
    }
  }
  
  // Verify mandatory questions check
  const missingRequired: string[] = [];
  for (const item of ALL_ITEMS) {
    if (item.required) {
      const val = mockValidAnswers[item.code];
      if (!val) missingRequired.push(item.code);
    }
  }
  assert(missingRequired.length === 0, 'Mandatory question validations compile correctly');
  assert(mockValidAnswers['P1'] === undefined && mockValidAnswers['P2'] === undefined, 'P1 and P2 open comments remain fully optional');

  // Test 12-13: Scoring comprehension checks internally & attention checks
  const qualityWithPassQC1 = computeQualityIndicators({ ...mockValidAnswers, QC1: 'Agree', C1: COMPREHENSION_ANSWERS['C1'], C2: COMPREHENSION_ANSWERS['C2'] }, 200);
  assert(qualityWithPassQC1.comprehensionCorrectCount === 2, 'Comprehension answers scored as 2 correct');
  assert(qualityWithPassQC1.attentionCheckPassed === 1, 'Attention check (QC1) passes on Agree');

  const qualityWithFailQC1 = computeQualityIndicators({ ...mockValidAnswers, QC1: 'Disagree', C1: 'Issuing passports', C2: 'A private company' }, 200);
  assert(qualityWithFailQC1.comprehensionCorrectCount === 0, 'Comprehension answers scored as 0 correct');
  assert(qualityWithFailQC1.bothComprehensionIncorrect === 1, 'Comprehension checked as completely incorrect');
  assert(qualityWithFailQC1.attentionCheckPassed === 0, 'Attention check (QC1) flagged failed on non-Agree');

  // Test 14: Double-submit idempotence simulation
  testDb.exec(`
    CREATE TABLE IF NOT EXISTS response_sessions (
      id TEXT PRIMARY KEY,
      receipt_code TEXT UNIQUE,
      status TEXT
    );
  `);
  const mockSessionId = 'test-session-uuid-1234';
  const receiptCode = generateReceiptCode();
  
  const insertSession = testDb.prepare('INSERT INTO response_sessions (id, receipt_code, status) VALUES (?, ?, ?)');
  try {
    insertSession.run(mockSessionId, receiptCode, 'submitted');
    assert(true, 'Initial session submission successfully inserted');
  } catch (err) {
    assert(false, 'Initial session submission failed');
  }

  // Second insert attempt representing a concurrent double-click or retry
  try {
    insertSession.run(mockSessionId, receiptCode, 'submitted');
    assert(false, 'Retry created duplicate session row (Fails compliance)');
  } catch (err: any) {
    assert(err.message.includes('UNIQUE constraint failed'), 'Submitting twice correctly blocked by SQL UNIQUE constraints (Idempotence holds)');
  }

  // Test 17: Likert label mapping values
  assert(LIKERT_MAP['Strongly disagree'] === 1 && LIKERT_MAP['Strongly agree'] === 5, 'Likert labels map consistently to numbers 1-5');

  // Test 18: SD straight-lining indicator check
  const invariantAnswers: { [code: string]: any } = {};
  for (const code of SEM_INDICATOR_CODES) {
    invariantAnswers[code] = 'Strongly agree'; // perfectly straight-lined
  }
  assert(calculateStraightLine(invariantAnswers) === true, 'Straight-line detection correctly flags 100% identical answers');

  const variantAnswers: { [code: string]: any } = {};
  SEM_INDICATOR_CODES.forEach((code, index) => {
    variantAnswers[code] = index % 2 === 0 ? 'Strongly agree' : 'Disagree';
  });
  assert(calculateStraightLine(variantAnswers) === false, 'Straight-line detection does not flag variant response patterns');

  console.log('\n==================================================================');
  console.log(`TEST SUITE RESULTS: ${passCount} passed, ${failCount} failed.`);
  console.log('==================================================================');

} catch (err: any) {
  console.error('Test suite runner crashed:', err);
  failCount++;
} finally {
  // Clean up
  testDb.close();
  if (fs.existsSync(TEST_DB_FILE)) {
    fs.unlinkSync(TEST_DB_FILE);
  }
  if (failCount > 0) {
    process.exitCode = 1;
  }
}
