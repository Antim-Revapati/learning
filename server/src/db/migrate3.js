const pool = require('../config/db');

const migrate3 = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`ALTER TABLE notes ADD COLUMN IF NOT EXISTS title VARCHAR(255)`);
    await client.query(`ALTER TABLE notes ADD COLUMN IF NOT EXISTS color VARCHAR(20) DEFAULT '#2a2a2a'`);
    await client.query('COMMIT');
    console.log('✅ Migration 3 completed — notes title + color added');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration 3 failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate3();
