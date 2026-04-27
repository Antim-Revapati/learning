const pool = require('../config/db');

const migrate9 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS case_studies (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        company VARCHAR(100),
        category VARCHAR(50) CHECK (category IN ('frontend','backend','system','database','performance','architecture')),
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy','Medium','Hard')),
        description TEXT,
        problem_statement TEXT,
        solution TEXT,
        key_decisions TEXT,
        lessons_learned TEXT,
        code_example TEXT,
        tags JSONB DEFAULT '[]',
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS case_study_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        case_study_id UUID REFERENCES case_studies(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        status VARCHAR(20) DEFAULT 'unseen' CHECK (status IN ('unseen','reading','completed')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(case_study_id, user_id)
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 9 done — case studies tables created');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 9 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate9();
