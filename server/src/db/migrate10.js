const pool = require("../config/db");

const migrate10 = async () => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // CS Fundamentals topics (OS, Networking, SQL, etc)
    await client.query(`
      CREATE TABLE IF NOT EXISTS cs_topics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        module VARCHAR(30) DEFAULT 'cs' CHECK (module IN ('os','networking','sql','cs-fundamentals','interview-tips')),
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS cs_concepts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        topic_id UUID REFERENCES cs_topics(id) ON DELETE CASCADE,
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy','Medium','Hard')),
        description TEXT,
        theory TEXT,
        code_example TEXT,
        common_mistakes TEXT,
        interview_questions TEXT,
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS cs_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        concept_id UUID REFERENCES cs_concepts(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        status VARCHAR(20) DEFAULT 'unseen' CHECK (status IN ('unseen','reading','completed')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(concept_id, user_id)
      )
    `);

    // Company interview guides
    await client.query(`
      CREATE TABLE IF NOT EXISTS company_guides (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        company VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        role VARCHAR(100),
        overview TEXT,
        interview_process TEXT,
        rounds_detail TEXT,
        topics_focus TEXT,
        tips TEXT,
        salary_range VARCHAR(100),
        difficulty VARCHAR(20),
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS sql_problems (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(500) NOT NULL,
        slug VARCHAR(500) UNIQUE NOT NULL,
        difficulty VARCHAR(20) CHECK (difficulty IN ('Easy','Medium','Hard')),
        description TEXT,
        schema_setup TEXT,
        expected_output TEXT,
        hint TEXT,
        solution TEXT,
        explanation TEXT,
        tags JSONB DEFAULT '[]',
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS sql_attempts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        problem_id UUID REFERENCES sql_problems(id) ON DELETE CASCADE,
        user_query TEXT,
        status VARCHAR(20) DEFAULT 'unseen' CHECK (status IN ('unseen','attempted','solved')),
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, problem_id)
      )
    `);

    await client.query("COMMIT");
    console.log(
      "✅ Migration 10 done — CS fundamentals + company guides tables",
    );
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Migration 10 failed:", err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

migrate10();
