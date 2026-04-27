const pool = require('../config/db');

const startSession = async (req, res) => {
  const { company, difficulty, count = 3 } = req.body;
  const userId = req.user.id;
  try {
    let query = `
      SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      WHERE 1=1
    `;
    const params = [userId];
    let idx = 2;

    if (difficulty) { query += ` AND p.difficulty = $${idx++}`; params.push(difficulty); }

    if (company) {
      query += ` AND p.id IN (
        SELECT pt.problem_id FROM problem_tags pt
        JOIN tags tg ON tg.id = pt.tag_id
        WHERE tg.name = $${idx++} AND tg.type = 'company'
      )`;
      params.push(company);
    }

    query += ` ORDER BY RANDOM() LIMIT $${idx++}`;
    params.push(count);

    const problems = await pool.query(query, params);

    const session = await pool.query(`
      INSERT INTO interview_sessions (user_id, problem_ids, company_filter, difficulty)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [userId, JSON.stringify(problems.rows.map(p => p.id)), company || null, difficulty || null]);

    res.status(201).json({ session: session.rows[0], problems: problems.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const completeSession = async (req, res) => {
  const { sessionId } = req.params;
  const { results, duration_seconds } = req.body;
  try {
    const result = await pool.query(`
      UPDATE interview_sessions SET
        results = $1, duration_seconds = $2, completed_at = NOW()
      WHERE id = $3 RETURNING *
    `, [JSON.stringify(results), duration_seconds, sessionId]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getSessions = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT * FROM interview_sessions WHERE user_id = $1
      ORDER BY created_at DESC LIMIT 20
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { startSession, completeSession, getSessions };
