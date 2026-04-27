const pool = require('../config/db');

const getTopics = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT t.*,
        COUNT(q.id) as total_questions,
        COUNT(ln.id) FILTER (WHERE ln.status='completed' AND ln.user_id=$1) as completed
      FROM lld_topics t
      LEFT JOIN lld_questions q ON q.topic_id = t.id
      LEFT JOIN lld_notes ln ON ln.question_id = q.id
      GROUP BY t.id ORDER BY t.order_index
    `, [userId]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getQuestions = async (req, res) => {
  const { topicSlug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT q.id, q.title, q.slug, q.difficulty, q.order_index, q.companies,
        q.description, t.name as topic_name,
        COALESCE(ln.status, 'unseen') as status
      FROM lld_questions q
      JOIN lld_topics t ON t.id = q.topic_id
      LEFT JOIN lld_notes ln ON ln.question_id = q.id AND ln.user_id = $1
      WHERE t.slug = $2
      ORDER BY q.order_index
    `, [userId, topicSlug]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getQuestion = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT q.*, t.name as topic_name, t.slug as topic_slug,
        COALESCE(ln.status, 'unseen') as status,
        ln.content, ln.code, ln.diagram_data, ln.id as note_id
      FROM lld_questions q
      JOIN lld_topics t ON t.id = q.topic_id
      LEFT JOIN lld_notes ln ON ln.question_id = q.id AND ln.user_id = $1
      WHERE q.slug = $2
    `, [userId, slug]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const saveNote = async (req, res) => {
  const { slug } = req.params;
  const { content, code, diagram_data, status } = req.body;
  const userId = req.user.id;
  try {
    const q = await pool.query('SELECT id FROM lld_questions WHERE slug=$1', [slug]);
    if (!q.rows.length) return res.status(404).json({ error: 'Not found' });
    const result = await pool.query(`
      INSERT INTO lld_notes (question_id, user_id, content, code, diagram_data, status)
      VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (question_id, user_id) DO UPDATE SET
        content=COALESCE($3,lld_notes.content),
        code=COALESCE($4,lld_notes.code),
        diagram_data=COALESCE($5,lld_notes.diagram_data),
        status=COALESCE($6,lld_notes.status),
        updated_at=NOW()
      RETURNING *
    `, [q.rows[0].id, userId, content, code, diagram_data ? JSON.stringify(diagram_data) : null, status || 'attempted']);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getTopics, getQuestions, getQuestion, saveNote };
