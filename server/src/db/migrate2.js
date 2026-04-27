const pool = require('../config/db');

const migrate2 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // HINTS
    await client.query(`
      CREATE TABLE IF NOT EXISTS problem_hints (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        hint_order INTEGER NOT NULL DEFAULT 1,
        content TEXT NOT NULL,
        is_ai_generated BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(problem_id, hint_order)
      )
    `);

    // APPROACH
    await client.query(`
      CREATE TABLE IF NOT EXISTS problem_approaches (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE UNIQUE,
        content TEXT NOT NULL,
        is_ai_generated BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // COMPLEXITY
    await client.query(`
      CREATE TABLE IF NOT EXISTS problem_complexity (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE UNIQUE,
        time_complexity VARCHAR(50),
        time_explanation TEXT,
        space_complexity VARCHAR(50),
        space_explanation TEXT,
        is_ai_generated BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // QUIZ QUESTIONS
    await client.query(`
      CREATE TABLE IF NOT EXISTS problem_quizzes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        type VARCHAR(30) CHECK (type IN ('mcq', 'fill_blank', 'complexity')) NOT NULL,
        question TEXT NOT NULL,
        options JSONB,
        correct_answer TEXT NOT NULL,
        explanation TEXT,
        is_ai_generated BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // QUIZ ATTEMPTS
    await client.query(`
      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        quiz_id UUID REFERENCES problem_quizzes(id) ON DELETE CASCADE,
        answer TEXT NOT NULL,
        is_correct BOOLEAN NOT NULL,
        attempted_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 2 completed — hints, approach, complexity, quiz tables created');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 2 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate2();
