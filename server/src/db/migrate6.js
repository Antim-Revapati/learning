const pool = require('../config/db');

const migrate6 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // SYSTEM DESIGN TOPICS
    await client.query(`
      CREATE TABLE IF NOT EXISTS sd_topics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // SYSTEM DESIGN QUESTIONS
    await client.query(`
      CREATE TABLE IF NOT EXISTS sd_questions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        topic_id UUID REFERENCES sd_topics(id) ON DELETE CASCADE,
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
        description TEXT,
        order_index INTEGER DEFAULT 0,
        companies JSONB DEFAULT '[]',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // SYSTEM DESIGN USER NOTES
    await client.query(`
      CREATE TABLE IF NOT EXISTS sd_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        question_id UUID REFERENCES sd_questions(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        diagram_data JSONB,
        status VARCHAR(20) DEFAULT 'unseen' CHECK (status IN ('unseen','attempted','completed')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(question_id, user_id)
      )
    `);

    // BEHAVIORAL QUESTIONS
    await client.query(`
      CREATE TABLE IF NOT EXISTS behavioral_questions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        category VARCHAR(100) NOT NULL,
        question TEXT NOT NULL,
        companies JSONB DEFAULT '[]',
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // BEHAVIORAL ANSWERS (STAR format)
    await client.query(`
      CREATE TABLE IF NOT EXISTS behavioral_answers (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        question_id UUID REFERENCES behavioral_questions(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        situation TEXT,
        task TEXT,
        action TEXT,
        result TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(question_id, user_id)
      )
    `);

    // SOLVE TIME TRACKING
    await client.query(`
      ALTER TABLE user_progress 
      ADD COLUMN IF NOT EXISTS solve_time_seconds INTEGER DEFAULT 0
    `);

    // DAILY STUDY PLAN
    await client.query(`
      CREATE TABLE IF NOT EXISTS study_plans (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        target_company VARCHAR(100),
        interview_date DATE,
        daily_target INTEGER DEFAULT 3,
        plan_data JSONB DEFAULT '[]',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // INTERVIEW EXPERIENCE NOTES
    await client.query(`
      CREATE TABLE IF NOT EXISTS interview_experiences (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        company VARCHAR(100) NOT NULL,
        role VARCHAR(100),
        date DATE,
        round VARCHAR(100),
        questions_asked JSONB DEFAULT '[]',
        difficulty VARCHAR(20),
        outcome VARCHAR(50),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // COMPLEXITY DRILL ATTEMPTS
    await client.query(`
      CREATE TABLE IF NOT EXISTS complexity_drill_attempts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        code_snippet TEXT NOT NULL,
        correct_time VARCHAR(20),
        correct_space VARCHAR(20),
        user_time VARCHAR(20),
        user_space VARCHAR(20),
        is_correct BOOLEAN,
        attempted_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 6 completed');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 6 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate6();
