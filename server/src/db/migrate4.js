const pool = require('../config/db');

const migrate4 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Add time tracking to user_progress
    await client.query(`ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS time_spent_seconds INTEGER DEFAULT 0`);

    // Add streak freeze to users
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_freezes INTEGER DEFAULT 1`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_freeze_reset TIMESTAMP DEFAULT NOW()`);

    // MISTAKE LOGS
    await client.query(`
      CREATE TABLE IF NOT EXISTS mistake_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        mistake_type VARCHAR(100) NOT NULL,
        custom_note TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // SPACED REPETITION
    await client.query(`
      CREATE TABLE IF NOT EXISTS spaced_repetition (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        next_review_date TIMESTAMP DEFAULT NOW(),
        interval_days INTEGER DEFAULT 1,
        ease_factor DECIMAL DEFAULT 2.5,
        repetitions INTEGER DEFAULT 0,
        last_reviewed TIMESTAMP,
        UNIQUE(user_id, problem_id)
      )
    `);

    // PATTERN ATTEMPTS
    await client.query(`
      CREATE TABLE IF NOT EXISTS pattern_attempts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        guessed_pattern VARCHAR(100),
        is_correct BOOLEAN,
        attempted_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // INTERVIEW SESSIONS
    await client.query(`
      CREATE TABLE IF NOT EXISTS interview_sessions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        problem_ids JSONB DEFAULT '[]',
        results JSONB DEFAULT '[]',
        duration_seconds INTEGER,
        company_filter VARCHAR(100),
        difficulty VARCHAR(20),
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 4 completed');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 4 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate4();
