const pool = require('../config/db');

const getAll = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT sp.id, sp.title, sp.slug, sp.difficulty, sp.description, sp.tags, sp.order_index,
        COALESCE(sa.status, 'unseen') as status
      FROM sql_problems sp
      LEFT JOIN sql_attempts sa ON sa.problem_id = sp.id AND sa.user_id = $1
      ORDER BY sp.order_index
    `, [userId]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getOne = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT sp.*,
        COALESCE(sa.status, 'unseen') as status,
        sa.user_query
      FROM sql_problems sp
      LEFT JOIN sql_attempts sa ON sa.problem_id = sp.id AND sa.user_id = $1
      WHERE sp.slug = $2
    `, [userId, slug]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const saveAttempt = async (req, res) => {
  const { slug } = req.params;
  const { user_query, status } = req.body;
  const userId = req.user.id;
  try {
    const p = await pool.query('SELECT id FROM sql_problems WHERE slug=$1', [slug]);
    if (!p.rows.length) return res.status(404).json({ error: 'Not found' });
    const result = await pool.query(`
      INSERT INTO sql_attempts (user_id, problem_id, user_query, status)
      VALUES ($1,$2,$3,$4)
      ON CONFLICT (user_id, problem_id) DO UPDATE SET
        user_query=COALESCE($3,sql_attempts.user_query),
        status=COALESCE($4,sql_attempts.status)
      RETURNING *
    `, [userId, p.rows[0].id, user_query, status || 'attempted']);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getAll, getOne, saveAttempt };
