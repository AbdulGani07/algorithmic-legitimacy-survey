import express from 'express';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { db, initDb } from './src/db.ts';
import { SECTIONS, ALL_ITEMS, SURVEY_VERSION_KEY, COMPREHENSION_ANSWERS, checkB3Validity, isValidConfiguredAnswer } from './src/surveyConfig.ts';
import { computeQualityIndicators, generateResponsesCSV, generateQualityCSV, generateDataDictionaryCSV, generateReceiptCode } from './src/serverUtils.ts';

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'alg-legitimacy-secure-jwt-secret-2026';

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured in production.');
}

async function startServer() {
  // Initialize the SQLite database
  initDb();

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use(cookieParser());

  // Simple Rate-limiting for admin login
  const loginAttempts = new Map<string, { count: number; resetTime: number }>();
  function checkLoginRateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const limit = loginAttempts.get(ip);
    
    if (limit && limit.resetTime > now) {
      if (limit.count >= 5) {
        return res.status(429).json({ error: 'Too many login attempts. Please try again in 5 minutes.' });
      }
      limit.count++;
    } else {
      loginAttempts.set(ip, { count: 1, resetTime: now + 5 * 60 * 1000 });
    }
    next();
  }

  // Admin auth middleware
  function authenticateAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
    const token = req.cookies.admin_session;
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized admin access.' });
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { username: string };
      (req as any).adminUser = decoded.username;
      next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired admin session.' });
    }
  }

  // ==================== PUBLIC API ENDPOINTS ====================

  /**
   * Health check endpoint
   */
  app.get('/api/health', (req, res) => {
    try {
      const result = db.prepare("SELECT 1").get();
      if (result) {
        return res.json({ status: 'ok', database: 'connected' });
      }
    } catch (err: any) {
      return res.status(500).json({ status: 'error', error: err.message });
    }
    res.status(500).json({ status: 'error', error: 'Database query failed' });
  });

  /**
   * Create/start an anonymous survey session (Eligibility and Consent flow)
   */
  app.post('/api/survey/session', (req, res) => {
    const { A1, A2, A3 } = req.body;

    if (!A1 || !A2 || !A3) {
      return res.status(400).json({ error: 'Missing age, residence, or consent fields.' });
    }

    const today = new Date().toISOString().slice(0, 10);

    // Evaluate eligibility criteria as per Section 6
    if (A1 !== 'Yes') {
      db.prepare(`
        INSERT INTO eligibility_events (event_date, reason, count)
        VALUES (?, 'under_18', 1)
        ON CONFLICT(event_date, reason) DO UPDATE SET count = count + 1
      `).run(today);
      return res.json({ eligible: false, reason: 'under_18' });
    }

    if (A2 !== 'Yes') {
      db.prepare(`
        INSERT INTO eligibility_events (event_date, reason, count)
        VALUES (?, 'outside_bangladesh', 1)
        ON CONFLICT(event_date, reason) DO UPDATE SET count = count + 1
      `).run(today);
      return res.json({ eligible: false, reason: 'outside_bangladesh' });
    }

    if (A3 !== 'Yes, I consent to participate') {
      db.prepare(`
        INSERT INTO eligibility_events (event_date, reason, count)
        VALUES (?, 'declined_consent', 1)
        ON CONFLICT(event_date, reason) DO UPDATE SET count = count + 1
      `).run(today);
      return res.json({ eligible: false, reason: 'declined_consent' });
    }

    // Active survey version lookup
    const version = db.prepare('SELECT id FROM survey_versions WHERE version_key = ? AND is_active = 1').get(SURVEY_VERSION_KEY) as { id: number };
    if (!version) {
      return res.status(500).json({ error: 'Survey configuration version is currently inactive.' });
    }

    const sessionId = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    // Create response session
    db.prepare(`
      INSERT INTO response_sessions (id, survey_version_id, status, started_at, last_activity_at, completion_percent, current_step, duplicate_signal)
      VALUES (?, ?, 'in_progress', ?, ?, 0, 'B', 0)
    `).run(sessionId, version.id, nowIso, nowIso);

    // Save Section A values inside answers table
    const saveAnswer = db.prepare(`
      INSERT INTO answers (response_session_id, question_code, value_text, updated_at)
      VALUES (?, ?, ?, ?)
    `);
    saveAnswer.run(sessionId, 'A1', A1, nowIso);
    saveAnswer.run(sessionId, 'A2', A2, nowIso);
    saveAnswer.run(sessionId, 'A3', A3, nowIso);

    // Set HttpOnly secure tracking cookie
    res.cookie('survey_session_id', sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({ eligible: true, sessionId });
  });

  /**
   * Retrieve a survey session and existing answers
   */
  app.get('/api/survey/session/:id', (req, res) => {
    const { id } = req.params;
    const session = db.prepare('SELECT * FROM response_sessions WHERE id = ?').get(id) as any;

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    // Retrieve single answers
    const answersList = db.prepare('SELECT question_code, value_text FROM answers WHERE response_session_id = ?').all(id) as any[];
    const answers: { [code: string]: any } = {};
    for (const ans of answersList) {
      answers[ans.question_code] = ans.value_text;
    }

    // Retrieve multi-select answers (like B3)
    const multiAnswers = db.prepare('SELECT question_code, option_value FROM multi_select_answers WHERE response_session_id = ?').all(id) as any[];
    for (const ans of multiAnswers) {
      if (!answers[ans.question_code]) {
        answers[ans.question_code] = [];
      }
      answers[ans.question_code].push(ans.option_value);
    }

    res.json({
      id: session.id,
      status: session.status,
      currentStep: session.current_step,
      completionPercent: session.completion_percent,
      receiptCode: session.receipt_code,
      answers
    });
  });

  /**
   * Autosave survey draft answers
   */
  app.post('/api/survey/session/:id/save', (req, res) => {
    const { id } = req.params;
    const { answers, currentStep } = req.body;

    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Invalid answers format.' });
    }

    // Lock verification
    const session = db.prepare('SELECT status FROM response_sessions WHERE id = ?').get(id) as any;
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    if (session.status !== 'in_progress') {
      return res.status(403).json({ error: 'This survey session has already been submitted or completed.' });
    }

    const nowIso = new Date().toISOString();

    const insertAnswer = db.prepare(`
      INSERT INTO answers (response_session_id, question_code, value_text, value_number, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(response_session_id, question_code) DO UPDATE SET
        value_text = excluded.value_text,
        value_number = excluded.value_number,
        updated_at = excluded.updated_at
    `);

    // Multi-select clearing and insertion helper
    const clearMulti = db.prepare('DELETE FROM multi_select_answers WHERE response_session_id = ? AND question_code = ?');
    const insertMulti = db.prepare('INSERT INTO multi_select_answers (response_session_id, question_code, option_value) VALUES (?, ?, ?)');

    // Transaction for atomic save operations
    const runSave = db.transaction(() => {
      let answeredCount = 3; // Section A answers already completed

      for (const [code, val] of Object.entries(answers)) {
        // Skip metadata/consent codes
        if (code === 'A1' || code === 'A2' || code === 'A3') continue;

        const configItem = ALL_ITEMS.find(item => item.code === code);
        if (!configItem) continue; // Skip unregistered keys

        if (!isValidConfiguredAnswer(configItem, val)) {
          throw new Error(`Invalid response value for ${code}.`);
        }

        if (configItem.type === 'multi') {
          clearMulti.run(id, code);
          if (Array.isArray(val)) {
            // Verify B3 exclusivity constraints
            if (code === 'B3' && !checkB3Validity(val)) {
              throw new Error('Invalid B3 response combination: cannot combine exclusive choices.');
            }
            for (const opt of val) {
              insertMulti.run(id, code, opt);
            }
            if (val.length > 0) answeredCount++;
          }
        } else {
          if (val !== undefined && val !== null && val !== '') {
            const rawText = String(val);
            // Translate LIKERT options to 1-5 numbers if appropriate
            const LIKERT_MAP: { [k: string]: number } = {
              'Strongly disagree': 1,
              'Disagree': 2,
              'Neither agree nor disagree': 3,
              'Agree': 4,
              'Strongly agree': 5
            };
            const rawNum = LIKERT_MAP[rawText] || null;

            insertAnswer.run(id, code, rawText, rawNum, nowIso);
            answeredCount++;
          } else {
            // Clear existing answer if empty
            db.prepare('DELETE FROM answers WHERE response_session_id = ? AND question_code = ?').run(id, code);
          }
        }
      }

      // Calculate approximate progress
      const percent = Math.min(100, Math.round((answeredCount / ALL_ITEMS.length) * 100));

      db.prepare(`
        UPDATE response_sessions
        SET last_activity_at = ?, completion_percent = ?, current_step = ?
        WHERE id = ?
      `).run(nowIso, percent, currentStep || 'B', id);
    });

    try {
      runSave();
      res.json({ status: 'ok' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  /**
   * Idempotent Submit endpoint with server-side quality calculation
   */
  app.post('/api/survey/session/:id/submit', (req, res) => {
    const { id } = req.params;

    const session = db.prepare('SELECT * FROM response_sessions WHERE id = ?').get(id) as any;
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    // Idempotency check - if already submitted, return the existing receipt
    if (session.status === 'submitted') {
      return res.json({ status: 'submitted', receiptCode: session.receipt_code });
    }

    if (session.status !== 'in_progress') {
      return res.status(400).json({ error: 'This session cannot be submitted.' });
    }

    // Collect all single answers
    const answersList = db.prepare('SELECT question_code, value_text FROM answers WHERE response_session_id = ?').all(id) as any[];
    const answers: { [code: string]: any } = {};
    for (const ans of answersList) {
      answers[ans.question_code] = ans.value_text;
    }

    // Collect all multi-select answers
    const multiAnswers = db.prepare('SELECT question_code, option_value FROM multi_select_answers WHERE response_session_id = ?').all(id) as any[];
    for (const ans of multiAnswers) {
      if (!answers[ans.question_code]) {
        answers[ans.question_code] = [];
      }
      answers[ans.question_code].push(ans.option_value);
    }

    // Validate that all required questions are answered
    const missingCodes: string[] = [];
    for (const item of ALL_ITEMS) {
      if (item.required) {
        const val = answers[item.code];
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          missingCodes.push(item.code);
        }
      }
    }

    if (missingCodes.length > 0) {
      return res.status(400).json({
        error: 'Validation failed: Outstanding required questions are unanswered.',
        missingCodes
      });
    }

    const nowIso = new Date().toISOString();
    const elapsedSeconds = Math.max(1, Math.floor((Date.now() - new Date(session.started_at).getTime()) / 1000));

    // Calculate response quality flags
    const quality = computeQualityIndicators(answers, elapsedSeconds);

    // Verify duplication signal (e.g. check if a duplicate token or other signals match, default to 0)
    let duplicateSignal = 0;
    const cookieToken = req.cookies.duplicate_token_hash;
    if (cookieToken) {
      const match = db.prepare('SELECT id FROM response_sessions WHERE client_generated_token_hash = ? AND status = "submitted" LIMIT 1').get(cookieToken);
      if (match) {
        duplicateSignal = 1;
      }
    }

    // Set browser duplicate signal token hash for future requests
    const uniqueToken = crypto.randomBytes(16).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(uniqueToken).digest('hex');

    const receiptCode = generateReceiptCode();

    const submitTransaction = db.transaction(() => {
      // 1. Write quality scoring records
      db.prepare(`
        INSERT INTO response_quality (
          response_session_id, comprehension_correct_count, both_comprehension_incorrect,
          attention_check_passed, straight_line_flag, speed_flag, missing_required_count, quality_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        quality.comprehensionCorrectCount,
        quality.bothComprehensionIncorrect,
        quality.attentionCheckPassed,
        quality.straightLineFlag,
        quality.speedFlag,
        quality.missingRequiredCount,
        quality.qualityNotes
      );

      // 2. Commit final submission details to response session
      db.prepare(`
        UPDATE response_sessions
        SET status = 'submitted',
            submitted_at = ?,
            elapsed_seconds = ?,
            receipt_code = ?,
            completion_percent = 100,
            client_generated_token_hash = ?,
            duplicate_signal = ?
        WHERE id = ?
      `).run(nowIso, elapsedSeconds, receiptCode, tokenHash, duplicateSignal, id);
    });

    try {
      submitTransaction();
      res.cookie('duplicate_token_hash', tokenHash, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 365 * 24 * 60 * 60 * 1000 // 1 year
      });
      res.json({ status: 'submitted', receiptCode });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to complete survey submission transaction.', detail: err.message });
    }
  });

  // ==================== ADMINISTRATIVE SECURED API ENDPOINTS ====================

  /**
   * Administrative login
   */
  app.post('/api/admin/login', checkLoginRateLimit, (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username) as any;
    if (!admin) {
      return res.status(401).json({ error: 'Invalid username or password credentials.' });
    }

    const isValid = bcrypt.compareSync(password, admin.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid username or password credentials.' });
    }

    // Set last login time
    db.prepare('UPDATE admins SET last_login_at = ? WHERE id = ?').run(new Date().toISOString(), admin.id);

    // Generate JWT
    const token = jwt.sign({ username: admin.username }, JWT_SECRET, { expiresIn: '8h' });

    // Set secure auth cookie
    res.cookie('admin_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000 // 8 hours
    });

    res.json({ status: 'ok', username: admin.username });
  });

  /**
   * Administrative logout
   */
  app.post('/api/admin/logout', (req, res) => {
    res.clearCookie('admin_session');
    res.json({ status: 'ok' });
  });

  /**
   * Verify authenticated state
   */
  app.get('/api/admin/me', (req, res) => {
    const token = req.cookies.admin_session;
    if (!token) {
      return res.json({ authenticated: false });
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { username: string };
      res.json({ authenticated: true, username: decoded.username });
    } catch (err) {
      res.json({ authenticated: false });
    }
  });

  /**
   * Administrative aggregate stats compilation
   */
  app.get('/api/admin/stats', authenticateAdmin, (req, res) => {
    try {
      const started = db.prepare("SELECT COUNT(*) as count FROM response_sessions").get() as any;
      const submitted = db.prepare("SELECT COUNT(*) as count FROM response_sessions WHERE status = 'submitted'").get() as any;
      const withdrawnOrExpired = db.prepare("SELECT COUNT(*) as count FROM response_sessions WHERE status IN ('withdrawn', 'expired')").get() as any;

      const completionRate = started.count > 0 ? Math.round((submitted.count / started.count) * 100) : 0;

      // Calculate median completion time safely
      const timesList = db.prepare("SELECT elapsed_seconds FROM response_sessions WHERE status = 'submitted' AND elapsed_seconds IS NOT NULL ORDER BY elapsed_seconds ASC").all() as any[];
      let medianCompletionTime = 0;
      if (timesList.length > 0) {
        const mid = Math.floor(timesList.length / 2);
        if (timesList.length % 2 !== 0) {
          medianCompletionTime = timesList[mid].elapsed_seconds;
        } else {
          medianCompletionTime = Math.round((timesList[mid - 1].elapsed_seconds + timesList[mid].elapsed_seconds) / 2);
        }
      }

      // Quality flags counters
      const compIncorrect = db.prepare("SELECT COUNT(*) as count FROM response_quality WHERE both_comprehension_incorrect = 1").get() as any;
      const attFailed = db.prepare("SELECT COUNT(*) as count FROM response_quality WHERE attention_check_passed = 0").get() as any;
      const straightLined = db.prepare("SELECT COUNT(*) as count FROM response_quality WHERE straight_line_flag = 1").get() as any;
      const speeded = db.prepare("SELECT COUNT(*) as count FROM response_quality WHERE speed_flag = 1").get() as any;
      const duplicates = db.prepare("SELECT COUNT(*) as count FROM response_sessions WHERE duplicate_signal = 1").get() as any;

      // Submissions by date
      const submissionsByDateRaw = db.prepare(`
        SELECT SUBSTR(submitted_at, 1, 10) as sdate, COUNT(*) as scount
        FROM response_sessions
        WHERE status = 'submitted' AND submitted_at IS NOT NULL
        GROUP BY sdate
        ORDER BY sdate ASC
        LIMIT 30
      `).all() as any[];

      const submissionsByDate = submissionsByDateRaw.map(row => ({
        date: row.sdate,
        count: row.scount
      }));

      // Aggregate Eligibility screen counters
      const eligibilityCounters = db.prepare("SELECT reason, SUM(count) as total FROM eligibility_events GROUP BY reason").all() as any[];

      res.json({
        started: started.count,
        submitted: submitted.count,
        withdrawnOrExpired: withdrawnOrExpired.count,
        completionRate,
        medianCompletionTime,
        comprehensionBothIncorrect: compIncorrect.count,
        attentionCheckFailed: attFailed.count,
        straightLiningFlagged: straightLined.count,
        speedFlagged: speeded.count,
        duplicateSignalFlagged: duplicates.count,
        submissionsByDate,
        eligibilityCounters
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to compile admin stats indicators.', detail: err.message });
    }
  });

  /**
   * Paginated responses list for the grid view
   */
  app.get('/api/admin/responses', authenticateAdmin, (req, res) => {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;
    const search = (req.query.search as string || '').trim();
    const statusFilter = req.query.status as string || '';
    const flagFilter = req.query.flag as string || '';

    const offset = (page - 1) * limit;

    let queryStr = `
      SELECT s.*, q.comprehension_correct_count, q.both_comprehension_incorrect, q.attention_check_passed, q.straight_line_flag, q.speed_flag, q.missing_required_count, q.quality_notes
      FROM response_sessions s
      LEFT JOIN response_quality q ON s.id = q.response_session_id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (search) {
      queryStr += ` AND (s.id LIKE ? OR s.receipt_code LIKE ?) `;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (statusFilter) {
      queryStr += ` AND s.status = ? `;
      params.push(statusFilter);
    }

    if (flagFilter) {
      if (flagFilter === 'attention') {
        queryStr += ` AND q.attention_check_passed = 0 `;
      } else if (flagFilter === 'comprehension') {
        queryStr += ` AND q.both_comprehension_incorrect = 1 `;
      } else if (flagFilter === 'straight_line') {
        queryStr += ` AND q.straight_line_flag = 1 `;
      } else if (flagFilter === 'speed') {
        queryStr += ` AND q.speed_flag = 1 `;
      } else if (flagFilter === 'duplicate') {
        queryStr += ` AND s.duplicate_signal = 1 `;
      }
    }

    // Count total matched records
    const countQuery = `SELECT COUNT(*) as count FROM (${queryStr})`;
    const totalRow = db.prepare(countQuery).get(...params) as { count: number };

    // Fetch paginated results
    queryStr += ` ORDER BY s.started_at DESC LIMIT ? OFFSET ? `;
    params.push(limit, offset);

    const rows = db.prepare(queryStr).all(...params) as any[];

    const formatted = rows.map(r => ({
      id: r.id,
      receiptCode: r.receipt_code || '',
      status: r.status,
      startedAt: r.started_at,
      submittedAt: r.submitted_at,
      elapsedSeconds: r.elapsed_seconds,
      completionPercent: r.completion_percent,
      duplicateSignal: r.duplicate_signal === 1,
      quality: r.comprehension_correct_count !== null ? {
        responseSessionId: r.id,
        comprehensionCorrectCount: r.comprehension_correct_count,
        bothComprehensionIncorrect: r.both_comprehension_incorrect === 1,
        attentionCheckPassed: r.attention_check_passed === null ? null : r.attention_check_passed === 1,
        straightLineFlag: r.straight_line_flag === 1,
        speedFlag: r.speed_flag === 1,
        missingRequiredCount: r.missing_required_count,
        qualityNotes: r.quality_notes
      } : null
    }));

    res.json({
      responses: formatted,
      total: totalRow.count,
      page,
      limit
    });
  });

  /**
   * Detailed response views including specific survey answers
   */
  app.get('/api/admin/responses/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;

    const session = db.prepare(`
      SELECT s.*, q.comprehension_correct_count, q.both_comprehension_incorrect, q.attention_check_passed, q.straight_line_flag, q.speed_flag, q.missing_required_count, q.quality_notes
      FROM response_sessions s
      LEFT JOIN response_quality q ON s.id = q.response_session_id
      WHERE s.id = ?
    `).get(id) as any;

    if (!session) {
      return res.status(404).json({ error: 'Response session not found.' });
    }

    // Retrieve single answers
    const answersList = db.prepare('SELECT question_code, value_text FROM answers WHERE response_session_id = ?').all(id) as any[];
    const answers: { [code: string]: any } = {};
    for (const ans of answersList) {
      answers[ans.question_code] = ans.value_text;
    }

    // Retrieve multi-select answers
    const multiAnswers = db.prepare('SELECT question_code, option_value FROM multi_select_answers WHERE response_session_id = ?').all(id) as any[];
    for (const ans of multiAnswers) {
      if (!answers[ans.question_code]) {
        answers[ans.question_code] = [];
      }
      answers[ans.question_code].push(ans.option_value);
    }

    res.json({
      id: session.id,
      receiptCode: session.receipt_code,
      status: session.status,
      startedAt: session.started_at,
      submittedAt: session.submitted_at,
      elapsedSeconds: session.elapsed_seconds,
      completionPercent: session.completion_percent,
      duplicateSignal: session.duplicate_signal === 1,
      answers,
      quality: session.comprehension_correct_count !== null ? {
        responseSessionId: session.id,
        comprehensionCorrectCount: session.comprehension_correct_count,
        bothComprehensionIncorrect: session.both_comprehension_incorrect === 1,
        attentionCheckPassed: session.attention_check_passed === null ? null : session.attention_check_passed === 1,
        straightLineFlag: session.straight_line_flag === 1,
        speedFlag: session.speed_flag === 1,
        missingRequiredCount: session.missing_required_count,
        qualityNotes: session.quality_notes
      } : null
    });
  });

  // Helper function to extract all submitted responses with their answers and quality metrics
  function fetchAllSubmittedResponses() {
    const sessions = db.prepare(`
      SELECT s.*, q.comprehension_correct_count, q.both_comprehension_incorrect, q.attention_check_passed, q.straight_line_flag, q.speed_flag, q.missing_required_count, q.quality_notes, v.version_key
      FROM response_sessions s
      JOIN survey_versions v ON s.survey_version_id = v.id
      LEFT JOIN response_quality q ON s.id = q.response_session_id
      WHERE s.status = 'submitted'
      ORDER BY s.submitted_at DESC
    `).all() as any[];

    return sessions.map(session => {
      // Single answers lookup
      const answersList = db.prepare('SELECT question_code, value_text FROM answers WHERE response_session_id = ?').all(session.id) as any[];
      const answers: { [code: string]: any } = {};
      for (const ans of answersList) {
        answers[ans.question_code] = ans.value_text;
      }

      // Multi answers lookup
      const multiAnswers = db.prepare('SELECT question_code, option_value FROM multi_select_answers WHERE response_session_id = ?').all(session.id) as any[];
      for (const ans of multiAnswers) {
        if (!answers[ans.question_code]) {
          answers[ans.question_code] = [];
        }
        answers[ans.question_code].push(ans.option_value);
      }

      return {
        ...session,
        answers
      };
    });
  }

  /**
   * Export CSV of Respondent Answers
   */
  app.get('/api/admin/export/responses', authenticateAdmin, (req, res) => {
    try {
      const data = fetchAllSubmittedResponses();
      const csv = generateResponsesCSV(data);

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="survey_responses_${new Date().toISOString().slice(0,10)}.csv"`);
      return res.status(200).send('\uFEFF' + csv); // Byte Order Mark for Excel
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to generate CSV export.', detail: err.message });
    }
  });

  /**
   * Export CSV of Quality Review indicators
   */
  app.get('/api/admin/export/quality', authenticateAdmin, (req, res) => {
    try {
      const data = fetchAllSubmittedResponses();
      const csv = generateQualityCSV(data);

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="quality_reviews_${new Date().toISOString().slice(0,10)}.csv"`);
      return res.status(200).send('\uFEFF' + csv);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to generate CSV export.', detail: err.message });
    }
  });

  /**
   * Export CSV Data Dictionary representation
   */
  app.get('/api/admin/export/dictionary', authenticateAdmin, (req, res) => {
    try {
      const csv = generateDataDictionaryCSV();

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="survey_data_dictionary.csv"`);
      return res.status(200).send('\uFEFF' + csv);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to generate CSV export.', detail: err.message });
    }
  });

  /**
   * Secure database download backup for researchers
   */
  app.get('/api/admin/backup', authenticateAdmin, (req, res) => {
    const backupPath = path.join(process.cwd(), 'survey_backup.db');
    db.backup(backupPath)
      .then(() => {
        res.download(backupPath, 'survey_backup.db', (err) => {
          // Clean up temp backup file
          try {
            if (fs.existsSync(backupPath)) {
              fs.unlinkSync(backupPath);
            }
          } catch (e) {
            console.error('Failed to clear temporary backup file:', e);
          }
        });
      })
      .catch(err => {
        res.status(500).json({ error: 'Database backup creation failed.', detail: err.message });
      });
  });

  // ==================== FRONTEND ASSET ROUTING & VITE INTEGRATION ====================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Algorithmic Legitimacy Survey Engine] Live on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to launch application server:', err);
});
