const pool = require('../config/db');

const getStreak = async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await pool.query(
      'SELECT streak_freezes, last_freeze_reset FROM users WHERE id = $1', [userId]
    );
    if (!user.rows.length) return res.status(404).json({ error: 'User not found' });

    // Reset freeze weekly
    const lastReset = user.rows[0].last_freeze_reset
      ? new Date(user.rows[0].last_freeze_reset)
      : new Date();
    const daysSinceReset = (Date.now() - lastReset) / (1000 * 60 * 60 * 24);
    let freezes = user.rows[0].streak_freezes || 0;
    if (daysSinceReset >= 7) {
      await pool.query(
        'UPDATE users SET streak_freezes = 1, last_freeze_reset = NOW() WHERE id = $1', [userId]
      );
      freezes = 1;
    }

    // Calculate REAL consecutive streak
    const activityResult = await pool.query(`
      SELECT DISTINCT DATE(last_attempted) as activity_date
      FROM user_progress
      WHERE user_id = $1 AND last_attempted >= NOW() - INTERVAL '90 days'
      ORDER BY activity_date DESC
    `, [userId]);

    const dates = activityResult.rows.map(r => r.activity_date.toISOString().split('T')[0]);
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    let streak = 0;
    let checkDate = new Date();

    // Count consecutive days from today backwards
    for (let i = 0; i < 90; i++) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (dates.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break; // streak broken
      }
    }

    const activeToday = dates.includes(today);

    // Get full activity for calendar (last 365 days)
    const calendarResult = await pool.query(`
      SELECT DATE(last_attempted) as date, COUNT(*) as count
      FROM user_progress
      WHERE user_id = $1 AND last_attempted >= NOW() - INTERVAL '365 days'
      GROUP BY DATE(last_attempted)
      ORDER BY date
    `, [userId]);

    res.json({
      streak_days: streak,
      active_today: activeToday,
      freezes_available: freezes,
      activity_calendar: calendarResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const useFreeze = async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await pool.query(
      'SELECT streak_freezes FROM users WHERE id = $1', [userId]
    );
    if (!user.rows.length || user.rows[0].streak_freezes <= 0) {
      return res.status(400).json({ error: 'No freezes available' });
    }
    await pool.query(
      'UPDATE users SET streak_freezes = streak_freezes - 1 WHERE id = $1', [userId]
    );
    // Insert a fake activity for today to preserve streak
    await pool.query(`
      INSERT INTO user_progress (user_id, problem_id, status, last_attempted)
      SELECT $1, id, 'unseen', NOW() FROM problems LIMIT 1
      ON CONFLICT DO NOTHING
    `, [userId]);
    res.json({ message: 'Streak frozen!', freezes_remaining: user.rows[0].streak_freezes - 1 });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getStreak, useFreeze };
