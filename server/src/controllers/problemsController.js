const pool = require('../config/db');

const getProblemsByTopic = async (req, res) => {
  const { topicSlug } = req.params;
  const userId = req.user.id;

  try {
    const result = await pool.query(`
      SELECT 
        p.*,
        t.name as topic_name,
        t.slug as topic_slug,
        COALESCE(up.status, 'unseen') as status,
        up.attempts,
        up.solved_at,
        up.last_attempted,
        json_agg(
          DISTINCT jsonb_build_object('id', tg.id, 'name', tg.name, 'type', tg.type)
        ) FILTER (WHERE tg.id IS NOT NULL) as tags
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      LEFT JOIN problem_tags pt ON pt.problem_id = p.id
      LEFT JOIN tags tg ON tg.id = pt.tag_id
      WHERE t.slug = $2
      GROUP BY p.id, t.name, t.slug, t.order_index, up.status, up.attempts, up.solved_at, up.last_attempted
      ORDER BY p.order_index
    `, [userId, topicSlug]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getProblemBySlug = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user.id;

  try {
    const result = await pool.query(`
      SELECT 
        p.*,
        t.name as topic_name,
        t.slug as topic_slug,
        COALESCE(up.status, 'unseen') as status,
        up.attempts,
        up.solved_at,
        json_agg(
          DISTINCT jsonb_build_object('id', tg.id, 'name', tg.name, 'type', tg.type)
        ) FILTER (WHERE tg.id IS NOT NULL) as tags
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      LEFT JOIN problem_tags pt ON pt.problem_id = p.id
      LEFT JOIN tags tg ON tg.id = pt.tag_id
      WHERE p.slug = $2
      GROUP BY p.id, t.name, t.slug, t.order_index, up.status, up.attempts, up.solved_at
    `, [userId, slug]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Problem not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateProblemStatus = async (req, res) => {
  const { slug } = req.params;
  const { status, solve_time_seconds } = req.body;
  const userId = req.user.id;

  const validStatuses = ['unseen', 'attempted', 'solved', 'revision'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (problem.rows.length === 0) return res.status(404).json({ error: 'Problem not found' });

    const problemId = problem.rows[0].id;

    await pool.query(`
      INSERT INTO user_progress (user_id, problem_id, status, attempts, last_attempted, solved_at, solve_time_seconds)
      VALUES ($1, $2, $3, 1, NOW(), CASE WHEN $3='solved' THEN NOW() ELSE NULL END, CASE WHEN $3='solved' THEN $4 ELSE 0 END)
      ON CONFLICT (user_id, problem_id) DO UPDATE SET
        status = EXCLUDED.status,
        attempts = user_progress.attempts + 1,
        last_attempted = NOW(),
        solved_at = CASE WHEN EXCLUDED.status = 'solved' THEN NOW() ELSE user_progress.solved_at END,
        solve_time_seconds = CASE WHEN EXCLUDED.status = 'solved' AND $4 > 0 THEN $4 ELSE user_progress.solve_time_seconds END
    `, [userId, problemId, status, solve_time_seconds || 0]);

    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAllProblems = async (req, res) => {
  const userId = req.user.id;
  const { difficulty, status, company, pattern, search } = req.query;

  try {
    let query = `
      SELECT 
        p.*,
        t.name as topic_name,
        t.slug as topic_slug,
        COALESCE(up.status, 'unseen') as status,
        json_agg(
          DISTINCT jsonb_build_object('id', tg.id, 'name', tg.name, 'type', tg.type)
        ) FILTER (WHERE tg.id IS NOT NULL) as tags
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      LEFT JOIN problem_tags pt ON pt.problem_id = p.id
      LEFT JOIN tags tg ON tg.id = pt.tag_id
      WHERE 1=1
    `;
    const params = [userId];
    let idx = 2;

    if (difficulty) { query += ` AND p.difficulty = $${idx++}`; params.push(difficulty); }
    if (search) { query += ` AND p.title ILIKE $${idx++}`; params.push(`%${search}%`); }

    query += ` GROUP BY p.id, t.name, t.slug, t.order_index, up.status, up.attempts, up.solved_at, up.last_attempted`;

    if (status) { query += ` HAVING COALESCE(up.status, 'unseen') = $${idx++}`; params.push(status); }

    query += ` ORDER BY t.order_index, p.order_index`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getProblemsByTopic, getProblemBySlug, updateProblemStatus, getAllProblems };
