const pool = require('../config/db');

const getTopicNotes = async (req, res) => {
  const { topicSlug } = req.params;
  const userId = req.user.id;
  try {
    const topic = await pool.query('SELECT id FROM topics WHERE slug = $1', [topicSlug]);
    if (!topic.rows.length) return res.status(404).json({ error: 'Topic not found' });

    const result = await pool.query(`
      SELECT * FROM topic_notes
      WHERE topic_id = $1 AND user_id = $2
      ORDER BY order_index, created_at
    `, [topic.rows[0].id, userId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const createTopicNote = async (req, res) => {
  const { topicSlug } = req.params;
  const { title, content, diagram_data, parent_id, note_type, order_index } = req.body;
  const userId = req.user.id;
  try {
    const topic = await pool.query('SELECT id FROM topics WHERE slug = $1', [topicSlug]);
    if (!topic.rows.length) return res.status(404).json({ error: 'Topic not found' });

    const result = await pool.query(`
      INSERT INTO topic_notes (topic_id, user_id, title, content, diagram_data, parent_id, note_type, order_index)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *
    `, [topic.rows[0].id, userId, title, content || null, diagram_data ? JSON.stringify(diagram_data) : null, parent_id || null, note_type || 'note', order_index || 0]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateTopicNote = async (req, res) => {
  const { noteId } = req.params;
  const { title, content, diagram_data, order_index } = req.body;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      UPDATE topic_notes SET
        title = COALESCE($1, title),
        content = COALESCE($2, content),
        diagram_data = COALESCE($3, diagram_data),
        order_index = COALESCE($4, order_index),
        updated_at = NOW()
      WHERE id = $5 AND user_id = $6 RETURNING *
    `, [title, content, diagram_data ? JSON.stringify(diagram_data) : null, order_index, noteId, userId]);
    if (!result.rows.length) return res.status(404).json({ error: 'Note not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteTopicNote = async (req, res) => {
  const { noteId } = req.params;
  const userId = req.user.id;
  try {
    await pool.query('DELETE FROM topic_notes WHERE id = $1 AND user_id = $2', [noteId, userId]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getTopicNotes, createTopicNote, updateTopicNote, deleteTopicNote };
