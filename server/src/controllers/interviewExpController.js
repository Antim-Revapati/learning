const pool = require('../config/db');

const getExperiences = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT * FROM interview_experiences WHERE user_id=$1 ORDER BY created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const createExperience = async (req, res) => {
  const { company, role, date, round, questions_asked, difficulty, outcome, notes } = req.body;
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      INSERT INTO interview_experiences (user_id, company, role, date, round, questions_asked, difficulty, outcome, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `, [userId, company, role, date, round, JSON.stringify(questions_asked||[]), difficulty, outcome, notes]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const deleteExperience = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    await pool.query('DELETE FROM interview_experiences WHERE id=$1 AND user_id=$2', [id, userId]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getExperiences, createExperience, deleteExperience };
