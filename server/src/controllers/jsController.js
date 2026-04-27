const pool = require('../config/db');

const getTopics = async (req, res) => {
  const { module } = req.query; // 'js' or 'react'
  const userId = req.user.id;
  try {
    let query = `
      SELECT t.*,
        COUNT(c.id) as total_concepts,
        COUNT(jn.id) FILTER (WHERE jn.status='completed' AND jn.user_id=$1) as completed
      FROM js_topics t
      LEFT JOIN js_concepts c ON c.topic_id = t.id
      LEFT JOIN js_notes jn ON jn.concept_id = c.id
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
        COALESCE(jn.status, 'unseen') as status
      FROM js_concepts c
      JOIN js_topics t ON t.id = c.topic_id
      LEFT JOIN js_notes jn ON jn.concept_id = c.id AND jn.user_id = $1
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
        COALESCE(jn.status, 'unseen') as status,
        jn.content, jn.id as note_id
      FROM js_concepts c
      JOIN js_topics t ON t.id = c.topic_id
      LEFT JOIN js_notes jn ON jn.concept_id = c.id AND jn.user_id = $1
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
    const c = await pool.query('SELECT id FROM js_concepts WHERE slug=$1', [slug]);
    if (!c.rows.length) return res.status(404).json({ error: 'Not found' });
    const result = await pool.query(`
      INSERT INTO js_notes (concept_id, user_id, content, status)
      VALUES ($1,$2,$3,$4)
      ON CONFLICT (concept_id, user_id) DO UPDATE SET
        content=COALESCE($3,js_notes.content),
        status=COALESCE($4,js_notes.status),
        updated_at=NOW()
      RETURNING *
    `, [c.rows[0].id, userId, content, status || 'reading']);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getTopics, getConcepts, getConcept, saveNote };
