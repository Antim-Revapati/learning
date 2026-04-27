const pool = require('../config/db');

const getNotesByProblem = async (req, res) => {
  const { problemSlug } = req.params;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT n.* FROM notes n
      JOIN problems p ON p.id = n.problem_id
      WHERE p.slug = $1 AND n.user_id = $2
      ORDER BY n.created_at DESC
    `, [problemSlug, userId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const createNote = async (req, res) => {
  const { problemSlug } = req.params;
  const { type, content, media_url, title, color } = req.body;
  const userId = req.user.id;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [problemSlug]);
    if (problem.rows.length === 0) return res.status(404).json({ error: 'Problem not found' });

    const result = await pool.query(`
      INSERT INTO notes (problem_id, user_id, type, content, media_url, title, color)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
    `, [problem.rows[0].id, userId, type || 'text', content, media_url, title || null, color || '#2a2a2a']);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateNote = async (req, res) => {
  const { noteId } = req.params;
  const { content, media_url, title, color } = req.body;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      UPDATE notes SET
        content = COALESCE($1, content),
        media_url = COALESCE($2, media_url),
        title = $3,
        color = COALESCE($4, color),
        updated_at = NOW()
      WHERE id = $5 AND user_id = $6 RETURNING *
    `, [content, media_url, title, color, noteId, userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Note not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteNote = async (req, res) => {
  const { noteId } = req.params;
  const userId = req.user.id;
  try {
    await pool.query('DELETE FROM notes WHERE id = $1 AND user_id = $2', [noteId, userId]);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getNotesByProblem, createNote, updateNote, deleteNote };
