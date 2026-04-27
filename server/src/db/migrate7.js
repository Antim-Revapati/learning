const pool = require('../config/db');

const migrate7 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // LLD Topics
    await client.query(`
      CREATE TABLE IF NOT EXISTS lld_topics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // LLD Questions
    await client.query(`
      CREATE TABLE IF NOT EXISTS lld_questions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        topic_id UUID REFERENCES lld_topics(id) ON DELETE CASCADE,
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
        description TEXT,
        requirements TEXT,
        key_concepts TEXT,
        class_diagram TEXT,
        example_code TEXT,
        order_index INTEGER DEFAULT 0,
        companies JSONB DEFAULT '[]',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // LLD User Notes
    await client.query(`
      CREATE TABLE IF NOT EXISTS lld_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        question_id UUID REFERENCES lld_questions(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        code TEXT,
        diagram_data JSONB,
        status VARCHAR(20) DEFAULT 'unseen' CHECK (status IN ('unseen','attempted','completed')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(question_id, user_id)
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 7 completed — LLD tables created');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 7 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate7();
