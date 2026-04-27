const pool = require('../config/db');

const migrate = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Enable UUID extension
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // USERS
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        telegram_chat_id VARCHAR(100),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // TOPICS
    await client.query(`
      CREATE TABLE IF NOT EXISTS topics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        order_index INTEGER NOT NULL DEFAULT 0,
        module VARCHAR(100) DEFAULT 'dsa',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // PROBLEMS
    await client.query(`
      CREATE TABLE IF NOT EXISTS problems (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
        order_index INTEGER NOT NULL DEFAULT 0,
        leetcode_url VARCHAR(500),
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // TAGS
    await client.query(`
      CREATE TABLE IF NOT EXISTS tags (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) CHECK (type IN ('topic', 'company', 'pattern')),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // PROBLEM_TAGS
    await client.query(`
      CREATE TABLE IF NOT EXISTS problem_tags (
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (problem_id, tag_id)
      )
    `);

    // SOLUTIONS
    await client.query(`
      CREATE TABLE IF NOT EXISTS solutions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL DEFAULT 'My Solution',
        code TEXT NOT NULL,
        language VARCHAR(50) DEFAULT 'javascript',
        approach VARCHAR(255),
        time_complexity VARCHAR(50),
        space_complexity VARCHAR(50),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // CODE TOOLTIPS
    await client.query(`
      CREATE TABLE IF NOT EXISTS code_tooltips (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        solution_id UUID REFERENCES solutions(id) ON DELETE CASCADE,
        line_number INTEGER NOT NULL,
        anchor_text VARCHAR(500),
        note TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // NOTES
    await client.query(`
      CREATE TABLE IF NOT EXISTS notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(20) CHECK (type IN ('text', 'image', 'audio', 'video')) DEFAULT 'text',
        content TEXT,
        media_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // USER PROGRESS
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_progress (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
        status VARCHAR(20) CHECK (status IN ('unseen', 'attempted', 'solved', 'revision')) DEFAULT 'unseen',
        attempts INTEGER DEFAULT 0,
        last_attempted TIMESTAMP,
        solved_at TIMESTAMP,
        UNIQUE(user_id, problem_id)
      )
    `);

    // REVISION LOG
    await client.query(`
      CREATE TABLE IF NOT EXISTS revision_log (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        period VARCHAR(20) CHECK (period IN ('daily', 'weekly', 'monthly')),
        problem_ids JSONB DEFAULT '[]',
        sent_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Migration completed successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate();
