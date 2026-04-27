const pool = require('../config/db');

const getTopics = async (req, res) => {
  const { module } = req.query;
  const userId = req.user.id;
  try {
    let query = `
      SELECT t.*,
        COUNT(c.id) as total_concepts,
        COUNT(cn.id) FILTER (WHERE cn.status='completed' AND cn.user_id=$1) as completed
      FROM cs_topics t
      LEFT JOIN cs_concepts c ON c.topic_id = t.id
      LEFT JOIN cs_notes cn ON cn.concept_id = c.id
      WHERE 1=1
    `;
    const params = [userId];
    if (module) { query += ` AND t.module = $2`; params.push(module); }
    query += ` GROUP BY t.id ORDER BY t.order_index`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getConcepts = async (req, res) => {
  const { topicSlug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT c.id, c.title, c.slug, c.difficulty, c.order_index, c.description,
        t.name as topic_name, t.module,
        COALESCE(cn.status, 'unseen') as status
      FROM cs_concepts c
      JOIN cs_topics t ON t.id = c.topic_id
      LEFT JOIN cs_notes cn ON cn.concept_id = c.id AND cn.user_id = $1
      WHERE t.slug = $2
      ORDER BY c.order_index
    `, [userId, topicSlug]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getConcept = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT c.*, t.name as topic_name, t.slug as topic_slug, t.module,
        COALESCE(cn.status, 'unseen') as status, cn.content
      FROM cs_concepts c
      JOIN cs_topics t ON t.id = c.topic_id
      LEFT JOIN cs_notes cn ON cn.concept_id = c.id AND cn.user_id = $1
      WHERE c.slug = $2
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
    const c = await pool.query('SELECT id FROM cs_concepts WHERE slug=$1', [slug]);
    if (!c.rows.length) return res.status(404).json({ error: 'Not found' });
    const result = await pool.query(`
      INSERT INTO cs_notes (concept_id, user_id, content, status)
      VALUES ($1,$2,$3,$4)
      ON CONFLICT (concept_id, user_id) DO UPDATE SET
        content=COALESCE($3,cs_notes.content),
        status=COALESCE($4,cs_notes.status),
        updated_at=NOW()
      RETURNING *
    `, [c.rows[0].id, userId, content, status || 'reading']);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getCompanyGuides = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM company_guides ORDER BY order_index`);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getCompanyGuide = async (req, res) => {
  const { slug } = req.params;
  try {
    const result = await pool.query(`SELECT * FROM company_guides WHERE slug=$1`, [slug]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getTopics, getConcepts, getConcept, saveNote, getCompanyGuides, getCompanyGuide };
