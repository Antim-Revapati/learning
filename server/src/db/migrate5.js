const pool = require('../config/db');

const migrate5 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Topic notes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS topic_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        diagram_data JSONB,
        parent_id UUID REFERENCES topic_notes(id) ON DELETE CASCADE,
        order_index INTEGER DEFAULT 0,
        note_type VARCHAR(20) DEFAULT 'note' CHECK (note_type IN ('note', 'subtopic', 'diagram')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration 5 completed — topic notes table created');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 5 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate5();
