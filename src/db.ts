import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { SURVEY_VERSION_KEY, SURVEY_TITLE } from './surveyConfig.ts';

const DB_FILE = path.join(process.cwd(), 'survey.db');

// Ensure database directory exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(DB_FILE);
db.pragma('foreign_keys = ON');

/**
 * Run migrations / create tables and indices if they do not exist
 */
export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS survey_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version_key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      questionnaire_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0,1)),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS response_sessions (
      id TEXT PRIMARY KEY,
      survey_version_id INTEGER NOT NULL REFERENCES survey_versions(id),
      status TEXT NOT NULL CHECK (status IN ('in_progress','submitted','withdrawn','expired')),
      started_at TEXT NOT NULL,
      last_activity_at TEXT NOT NULL,
      submitted_at TEXT,
      elapsed_seconds INTEGER,
      receipt_code TEXT UNIQUE,
      completion_percent INTEGER NOT NULL DEFAULT 0,
      current_step TEXT,
      client_generated_token_hash TEXT,
      duplicate_signal INTEGER NOT NULL DEFAULT 0 CHECK (duplicate_signal IN (0,1))
    );

    CREATE TABLE IF NOT EXISTS answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      response_session_id TEXT NOT NULL REFERENCES response_sessions(id) ON DELETE CASCADE,
      question_code TEXT NOT NULL,
      value_text TEXT,
      value_number INTEGER,
      updated_at TEXT NOT NULL,
      UNIQUE(response_session_id, question_code)
    );

    CREATE TABLE IF NOT EXISTS multi_select_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      response_session_id TEXT NOT NULL REFERENCES response_sessions(id) ON DELETE CASCADE,
      question_code TEXT NOT NULL,
      option_value TEXT NOT NULL,
      UNIQUE(response_session_id, question_code, option_value)
    );

    CREATE TABLE IF NOT EXISTS response_quality (
      response_session_id TEXT PRIMARY KEY REFERENCES response_sessions(id) ON DELETE CASCADE,
      comprehension_correct_count INTEGER NOT NULL DEFAULT 0,
      both_comprehension_incorrect INTEGER NOT NULL DEFAULT 0 CHECK (both_comprehension_incorrect IN (0,1)),
      attention_check_passed INTEGER CHECK (attention_check_passed IN (0,1)),
      straight_line_flag INTEGER NOT NULL DEFAULT 0 CHECK (straight_line_flag IN (0,1)),
      speed_flag INTEGER NOT NULL DEFAULT 0 CHECK (speed_flag IN (0,1)),
      missing_required_count INTEGER NOT NULL DEFAULT 0,
      quality_notes TEXT
    );

    CREATE TABLE IF NOT EXISTS eligibility_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_date TEXT NOT NULL,
      reason TEXT NOT NULL CHECK (reason IN ('under_18','outside_bangladesh','declined_consent')),
      count INTEGER NOT NULL DEFAULT 1,
      UNIQUE(event_date, reason)
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_status_submitted ON response_sessions(status, submitted_at);
    CREATE INDEX IF NOT EXISTS idx_answers_session ON answers(response_session_id);
    CREATE INDEX IF NOT EXISTS idx_answers_code ON answers(question_code);
  `);

  // Seed default survey version
  const checkVersion = db.prepare('SELECT id FROM survey_versions WHERE version_key = ?').get(SURVEY_VERSION_KEY);
  if (!checkVersion) {
    db.prepare(`
      INSERT INTO survey_versions (version_key, title, questionnaire_hash, is_active, created_at)
      VALUES (?, ?, ?, 1, ?)
    `).run(
      SURVEY_VERSION_KEY,
      SURVEY_TITLE,
      'immutable-hash-v1', // standard text hash representation
      new Date().toISOString()
    );
    console.log(`Seeded survey version: ${SURVEY_VERSION_KEY}`);
  }

  // Seed default admin user if none exists
  const checkAdmin = db.prepare('SELECT id FROM admins LIMIT 1').get();
  if (!checkAdmin) {
    if (process.env.NODE_ENV === 'production' && (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)) {
      throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured before the first production launch.');
    }
    const adminUser = process.env.ADMIN_USERNAME || 'admin';
    const adminPass = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(adminPass, salt);

    db.prepare(`
      INSERT INTO admins (username, password_hash, created_at)
      VALUES (?, ?, ?)
    `).run(adminUser, hash, new Date().toISOString());

    console.log(`Seeded admin account. Username: "${adminUser}", Password: "${adminPass}"`);
  }
}

/**
 * Backup Database to a secure target path
 */
export function backupDatabase(targetPath: string): Promise<any> {
  return db.backup(targetPath);
}
