const pool = require('../config/db');

const MISTAKE_TYPES = [
  "Couldn't identify the pattern",
  "Knew pattern, got stuck on code",
  "Wrong time/space complexity approach",
  "Missed edge cases",
  "Had no idea where to start",
  "Understood but couldn't implement cleanly",
];

const logMistake = async (req, res) => {
  const { problem_id, mistake_type, custom_note } = req.body;
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `INSERT INTO mistake_logs (user_id, problem_id, mistake_type, custom_note)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, problem_id, mistake_type, custom_note || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMistakes = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT ml.*, p.title, p.slug, p.difficulty, t.name as topic_name
      FROM mistake_logs ml
      JOIN problems p ON p.id = ml.problem_id
      JOIN topics t ON t.id = p.topic_id
      WHERE ml.user_id = $1
      ORDER BY ml.created_at DESC
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getMistakeStats = async (req, res) => {
  const userId = req.user.id;
  try {
    const byType = await pool.query(`
      SELECT mistake_type, COUNT(*) as count
      FROM mistake_logs WHERE user_id = $1
      GROUP BY mistake_type ORDER BY count DESC
    `, [userId]);

    const byTopic = await pool.query(`
      SELECT t.name as topic_name, ml.mistake_type, COUNT(*) as count
      FROM mistake_logs ml
      JOIN problems p ON p.id = ml.problem_id
      JOIN topics t ON t.id = p.topic_id
      WHERE ml.user_id = $1
      GROUP BY t.name, ml.mistake_type
      ORDER BY count DESC
    `, [userId]);

    res.json({ by_type: byType.rows, by_topic: byTopic.rows });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { logMistake, getMistakes, getMistakeStats, MISTAKE_TYPES };
