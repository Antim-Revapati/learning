const pool = require('../config/db');

const getAll = async (req, res) => {
  const { category } = req.query;
  const userId = req.user.id;
  try {
    let query = `
      SELECT cs.id, cs.title, cs.slug, cs.company, cs.category, cs.difficulty,
        cs.description, cs.tags, cs.order_index,
        COALESCE(csn.status, 'unseen') as status
      FROM case_studies cs
      LEFT JOIN case_study_notes csn ON csn.case_study_id = cs.id AND csn.user_id = $1
      WHERE 1=1
    `;
    const params = [userId];
    if (category) { query += ` AND cs.category = $2`; params.push(category); }
    query += ` ORDER BY cs.order_index`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getOne = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT cs.*,
        COALESCE(csn.status, 'unseen') as status,
        csn.content
      FROM case_studies cs
      LEFT JOIN case_study_notes csn ON csn.case_study_id = cs.id AND csn.user_id = $1
      WHERE cs.slug = $2
    `, [userId, slug]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const saveNote = async (req, res) => {
  const { slug } = req.params;
  const { content, status } = req.body;
  const userId = req.user.id;
  try {
    const cs = await pool.query('SELECT id FROM case_studies WHERE slug=$1', [slug]);
    if (!cs.rows.length) return res.status(404).json({ error: 'Not found' });
    const result = await pool.query(`
      INSERT INTO case_study_notes (case_study_id, user_id, content, status)
      VALUES ($1,$2,$3,$4)
      ON CONFLICT (case_study_id, user_id) DO UPDATE SET
        content=COALESCE($3,case_study_notes.content),
        status=COALESCE($4,case_study_notes.status),
        updated_at=NOW()
      RETURNING *
    `, [cs.rows[0].id, userId, content, status || 'reading']);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getAll, getOne, saveNote };
