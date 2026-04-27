const pool = require('../config/db');

const getAllTopics = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.*,
        COUNT(p.id) as total_problems,
        COUNT(up.id) FILTER (WHERE up.status = 'solved' AND up.user_id = $1) as solved_count
      FROM topics t
      LEFT JOIN problems p ON p.topic_id = t.id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      WHERE t.module = 'dsa'
      GROUP BY t.id
      ORDER BY t.order_index
    `, [req.user.id]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getTopicBySlug = async (req, res) => {
  const { slug } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM topics WHERE slug = $1`,
      [slug]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Topic not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getAllTopics, getTopicBySlug };
