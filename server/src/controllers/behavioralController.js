const pool = require('../config/db');

const getQuestions = async (req, res) => {
  const userId = req.user.id;
  const { company, category } = req.query;
  try {
    let query = `
      SELECT bq.*,
        ba.situation, ba.task, ba.action, ba.result, ba.notes,
        ba.id as answer_id,
        CASE WHEN ba.id IS NOT NULL THEN true ELSE false END as answered
      FROM behavioral_questions bq
      LEFT JOIN behavioral_answers ba ON ba.question_id=bq.id AND ba.user_id=$1
      WHERE 1=1
    `;
    const params = [userId];
    let idx = 2;
    if (category) { query += ` AND bq.category=$${idx++}`; params.push(category); }
    if (company) { query += ` AND bq.companies @> $${idx++}`; params.push(JSON.stringify([company])); }
    query += ` ORDER BY bq.category, bq.order_index`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const saveAnswer = async (req, res) => {
  const { questionId } = req.params;
  const { situation, task, action, result: resultText, notes } = req.body;
  const userId = req.user.id;
  try {
    const res2 = await pool.query(`
      INSERT INTO behavioral_answers (question_id, user_id, situation, task, action, result, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      ON CONFLICT (question_id, user_id) DO UPDATE SET
        situation=$3, task=$4, action=$5, result=$6, notes=$7, updated_at=NOW()
      RETURNING *
    `, [questionId, userId, situation, task, action, resultText, notes]);
    res.json(res2.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

const getCategories = async (req, res) => {
  try {
    const result = await pool.query(`SELECT DISTINCT category FROM behavioral_questions ORDER BY category`);
    res.json(result.rows.map(r => r.category));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { getQuestions, saveAnswer, getCategories };
