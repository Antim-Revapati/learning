const pool = require('../config/db');

// SM-2 Algorithm
const sm2 = (quality, repetitions, easeFactor, interval) => {
  if (quality >= 3) {
    let newInterval;
    if (repetitions === 0) newInterval = 1;
    else if (repetitions === 1) newInterval = 3;
    else newInterval = Math.round(interval * easeFactor);
    const newEase = Math.max(1.3, easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    return { interval: newInterval, easeFactor: newEase, repetitions: repetitions + 1 };
  } else {
    return { interval: 1, easeFactor: Math.max(1.3, easeFactor - 0.2), repetitions: 0 };
  }
};

const getDueProblems = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT sr.problem_id as id, sr.next_review_date, sr.interval_days, p.title, p.slug, p.difficulty, p.description, t.name as topic_name
      FROM spaced_repetition sr
      JOIN problems p ON p.id = sr.problem_id
      JOIN topics t ON t.id = p.topic_id
      WHERE sr.user_id = $1 AND sr.next_review_date <= NOW()
      ORDER BY sr.next_review_date ASC
      LIMIT 20
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const scheduleReview = async (req, res) => {
  const { problem_id, quality } = req.body; // quality: 0-5
  const userId = req.user.id;
  try {
    const existing = await pool.query(
      `SELECT * FROM spaced_repetition WHERE user_id = $1 AND problem_id = $2`,
      [userId, problem_id]
    );

    let rep = existing.rows[0] || { repetitions: 0, ease_factor: 2.5, interval_days: 1 };
    const { interval, easeFactor, repetitions } = sm2(
      quality, rep.repetitions, parseFloat(rep.ease_factor), rep.interval_days
    );

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    const result = await pool.query(`
      INSERT INTO spaced_repetition (user_id, problem_id, next_review_date, interval_days, ease_factor, repetitions, last_reviewed)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      ON CONFLICT (user_id, problem_id) DO UPDATE SET
        next_review_date = $3, interval_days = $4, ease_factor = $5,
        repetitions = $6, last_reviewed = NOW()
      RETURNING *
    `, [userId, problem_id, nextReview, interval, easeFactor, repetitions]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const autoSchedule = async (userId, problemId) => {
  try {
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + 1);
    await pool.query(`
      INSERT INTO spaced_repetition (user_id, problem_id, next_review_date, interval_days, ease_factor, repetitions)
      VALUES ($1, $2, $3, 1, 2.5, 0)
      ON CONFLICT (user_id, problem_id) DO NOTHING
    `, [userId, problemId, nextReview]);
  } catch (err) {
    console.error('Auto-schedule failed:', err);
  }
};

module.exports = { getDueProblems, scheduleReview, autoSchedule };
