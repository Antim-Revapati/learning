const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const result = await pool.query('SELECT id,company,slug,logo_color,difficulty,salary_range,overview,order_index FROM company_guides ORDER BY order_index');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getOne = async (req, res) => {
  const { slug } = req.params;
  try {
    const result = await pool.query('SELECT * FROM company_guides WHERE slug=$1', [slug]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getAll, getOne };
