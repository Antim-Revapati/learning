const pool = require('../config/db');

const getTopics = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT t.*,
        COUNT(q.id) as total_questions,
        COUNT(sn.id) FILTER (WHERE sn.status='completed' AND sn.user_id=$1) as completed
      FROM sd_topics t
      LEFT JOIN sd_questions q ON q.topic_id = t.id
      LEFT JOIN sd_notes sn ON sn.question_id = q.id
      GROUP BY t.id ORDER BY t.order_index
    `, [userId]);
    res.json(result.rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
};

const getQuestions = async (req, res) => {
  const { topicSlug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT q.id, q.title, q.slug, q.difficulty, q.description, q.companies, q.order_index, 
        t.name as topic_name,
        COALESCE(sn.status, 'unseen') as status
      FROM sd_questions q
      JOIN sd_topics t ON t.id = q.topic_id
      LEFT JOIN sd_notes sn ON sn.question_id = q.id AND sn.user_id = $1
      WHERE t.slug = $2
      ORDER BY q.order_index
    `, [userId, topicSlug]);
    res.json(result.rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
};

const getQuestion = async (req, res) => {
  const { slug } = req.params;
  const userId = req.user.id;
  try {
    // First get basic question data
    const result = await pool.query(`
      SELECT q.id, q.title, q.slug, q.difficulty, q.description, q.companies, q.order_index,
        t.name as topic_name, t.slug as topic_slug,
        COALESCE(sn.status, 'unseen') as status,
        sn.content, sn.diagram_data, sn.id as note_id
      FROM sd_questions q
      JOIN sd_topics t ON t.id = q.topic_id
      LEFT JOIN sd_notes sn ON sn.question_id = q.id AND sn.user_id = $1
      WHERE q.slug = $2
    `, [userId, slug]);
    
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    
    const question = result.rows[0];
    
    // Try to get theory fields if they exist (added by seed_sd_enhanced)
    try {
      const theoryResult = await pool.query(
        `SELECT theory, key_points, common_mistakes FROM sd_questions WHERE slug=$1`,
        [slug]
      );
      if (theoryResult.rows.length) {
        question.theory = theoryResult.rows[0].theory;
        question.key_points = theoryResult.rows[0].key_points;
        question.common_mistakes = theoryResult.rows[0].common_mistakes;
      }
    } catch (e) {
      // Columns don't exist yet - that's OK
    }
    
    res.json(question);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
};

const saveNote = async (req, res) => {
  const { slug } = req.params;
  const { content, diagram_data, status } = req.body;
  const userId = req.user.id;
  try {
    const q = await pool.query('SELECT id FROM sd_questions WHERE slug=$1', [slug]);
    if (!q.rows.length) return res.status(404).json({ error: 'Not found' });
    const result = await pool.query(`
      INSERT INTO sd_notes (question_id, user_id, content, diagram_data, status)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (question_id, user_id) DO UPDATE SET
        content=COALESCE($3,sd_notes.content),
        diagram_data=COALESCE($4::jsonb,sd_notes.diagram_data),
        status=COALESCE($5,sd_notes.status),
        updated_at=NOW()
      RETURNING *
    `, [q.rows[0].id, userId, content, diagram_data ? JSON.stringify(diagram_data) : null, status || 'attempted']);
    res.json(result.rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getTopics, getQuestions, getQuestion, saveNote };
