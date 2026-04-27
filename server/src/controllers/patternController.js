const pool = require('../config/db');

const submitPatternGuess = async (req, res) => {
  const { problem_id, guessed_pattern } = req.body;
  const userId = req.user.id;
  try {
    const patterns = await pool.query(`
      SELECT tg.name FROM problem_tags pt
      JOIN tags tg ON tg.id = pt.tag_id
      WHERE pt.problem_id = $1 AND tg.type = 'pattern'
    `, [problem_id]);

    const correctPatterns = patterns.rows.map(r => r.name.toLowerCase());
    const is_correct = correctPatterns.includes(guessed_pattern.toLowerCase());

    await pool.query(
      `INSERT INTO pattern_attempts (user_id, problem_id, guessed_pattern, is_correct)
       VALUES ($1, $2, $3, $4)`,
      [userId, problem_id, guessed_pattern, is_correct]
    );

    res.json({ is_correct, correct_patterns: patterns.rows.map(r => r.name) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getPatternStats = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) as total_attempts,
        SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct,
        ROUND(AVG(CASE WHEN is_correct THEN 100 ELSE 0 END), 1) as accuracy
      FROM pattern_attempts WHERE user_id = $1
    `, [userId]);

    const byPattern = await pool.query(`
      SELECT guessed_pattern,
        COUNT(*) as attempts,
        SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct
      FROM pattern_attempts WHERE user_id = $1
      GROUP BY guessed_pattern ORDER BY attempts DESC
    `, [userId]);

    res.json({ overall: result.rows[0], by_pattern: byPattern.rows });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getPatternProblems = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name,
        COALESCE(up.status, 'unseen') as status
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      ORDER BY RANDOM() LIMIT 10
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { submitPatternGuess, getPatternStats, getPatternProblems };
