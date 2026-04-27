const pool = require('../config/db');

const migrate8 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // JS/React Topics
    await client.query(`
      CREATE TABLE IF NOT EXISTS js_topics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        module VARCHAR(20) DEFAULT 'js' CHECK (module IN ('js', 'react')),
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // JS/React Concepts (like LLD questions but for JS)
    await client.query(`
      CREATE TABLE IF NOT EXISTS js_concepts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        topic_id UUID REFERENCES js_topics(id) ON DELETE CASCADE,
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
        description TEXT,
        theory TEXT,
        code_example TEXT,
        common_mistakes TEXT,
        interview_questions TEXT,
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // User notes per concept
    await client.query(`
      CREATE TABLE IF NOT EXISTS js_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        concept_id UUID REFERENCES js_concepts(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        status VARCHAR(20) DEFAULT 'unseen' CHECK (status IN ('unseen','reading','completed')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(concept_id, user_id)
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 8 done — JS/React tables created');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 8 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate8();
