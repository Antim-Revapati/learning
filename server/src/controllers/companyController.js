const pool = require('../config/db');

const getAllCompanies = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT tg.id, tg.name,
        COUNT(DISTINCT pt.problem_id) as total_problems,
        COUNT(DISTINCT CASE WHEN up.status = 'solved' THEN up.problem_id END) as solved
      FROM tags tg
      JOIN problem_tags pt ON pt.tag_id = tg.id
      LEFT JOIN user_progress up ON up.problem_id = pt.problem_id AND up.user_id = $1
      WHERE tg.type = 'company'
      GROUP BY tg.id, tg.name
      ORDER BY total_problems DESC
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getCompanyProblems = async (req, res) => {
  const { company } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT p.*, t.name as topic_name,
        COALESCE(up.status, 'unseen') as status,
        json_agg(DISTINCT jsonb_build_object('name', tg.name, 'type', tg.type))
          FILTER (WHERE tg.id IS NOT NULL) as tags
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      JOIN problem_tags pt ON pt.problem_id = p.id
      JOIN tags tg_company ON tg_company.id = pt.tag_id AND tg_company.name = $1 AND tg_company.type = 'company'
      LEFT JOIN problem_tags pt2 ON pt2.problem_id = p.id
      LEFT JOIN tags tg ON tg.id = pt2.tag_id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $2
      GROUP BY p.id, t.name, up.status
      ORDER BY p.difficulty, p.order_index
    `, [company, userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getAllCompanies, getCompanyProblems };
