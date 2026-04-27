const pool = require('../config/db');

const getOverallProgress = async (req, res) => {
  const userId = req.user.id;
  try {
    const [overall, byTopic, byDifficulty, recentActivity, solveTime, mistakeStats,
           sdProgress, lldProgress, jsProgress, behavioralProgress] = await Promise.all([

      // DSA overall
      pool.query(`
        SELECT
          COUNT(p.id) as total_problems,
          COUNT(up.id) FILTER (WHERE up.status = 'solved') as solved,
          COUNT(up.id) FILTER (WHERE up.status = 'attempted') as attempted,
          COUNT(up.id) FILTER (WHERE up.status = 'revision') as revision
        FROM problems p
        LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
      `, [userId]),

      // By topic
      pool.query(`
        SELECT t.id, t.name, t.slug, t.order_index,
          COUNT(p.id) as total,
          COUNT(up.id) FILTER (WHERE up.status = 'solved') as solved,
          COUNT(up.id) FILTER (WHERE up.status = 'attempted') as attempted,
          ROUND(AVG(up.solve_time_seconds) FILTER (WHERE up.status = 'solved' AND up.solve_time_seconds > 0)) as avg_solve_time
        FROM topics t
        LEFT JOIN problems p ON p.topic_id = t.id
        LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
        WHERE t.module = 'dsa'
        GROUP BY t.id ORDER BY t.order_index
      `, [userId]),

      // By difficulty
      pool.query(`
        SELECT p.difficulty,
          COUNT(p.id) as total,
          COUNT(up.id) FILTER (WHERE up.status = 'solved') as solved,
          ROUND(AVG(up.solve_time_seconds) FILTER (WHERE up.status = 'solved' AND up.solve_time_seconds > 0)) as avg_solve_time
        FROM problems p
        LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
        GROUP BY p.difficulty
      `, [userId]),

      // Recent activity (last 30 days) for calendar
      pool.query(`
        SELECT DATE(up.last_attempted) as date, COUNT(*) as problems_touched
        FROM user_progress up
        WHERE up.user_id = $1 AND up.last_attempted >= NOW() - INTERVAL '365 days'
        GROUP BY DATE(up.last_attempted) ORDER BY date ASC
      `, [userId]),

      // Solve time by difficulty
      pool.query(`
        SELECT
          ROUND(AVG(solve_time_seconds) FILTER (WHERE p.difficulty='Easy' AND solve_time_seconds > 0)) as avg_easy,
          ROUND(AVG(solve_time_seconds) FILTER (WHERE p.difficulty='Medium' AND solve_time_seconds > 0)) as avg_medium,
          ROUND(AVG(solve_time_seconds) FILTER (WHERE p.difficulty='Hard' AND solve_time_seconds > 0)) as avg_hard
        FROM user_progress up
        JOIN problems p ON p.id = up.problem_id
        WHERE up.user_id = $1 AND up.status = 'solved'
      `, [userId]),

      // Top mistakes
      pool.query(`
        SELECT mistake_type, COUNT(*) as count
        FROM mistake_logs WHERE user_id = $1
        GROUP BY mistake_type ORDER BY count DESC LIMIT 5
      `, [userId]),

      // System Design progress
      pool.query(`
        SELECT COUNT(q.id) as total,
          COUNT(sn.id) FILTER (WHERE sn.status = 'completed') as completed,
          COUNT(sn.id) FILTER (WHERE sn.status = 'attempted') as attempted
        FROM sd_questions q
        LEFT JOIN sd_notes sn ON sn.question_id = q.id AND sn.user_id = $1
      `, [userId]),

      // LLD progress
      pool.query(`
        SELECT COUNT(q.id) as total,
          COUNT(ln.id) FILTER (WHERE ln.status = 'completed') as completed,
          COUNT(ln.id) FILTER (WHERE ln.status = 'attempted') as attempted
        FROM lld_questions q
        LEFT JOIN lld_notes ln ON ln.question_id = q.id AND ln.user_id = $1
      `, [userId]),

      // JS/React progress
      pool.query(`
        SELECT COUNT(c.id) as total,
          COUNT(jn.id) FILTER (WHERE jn.status = 'completed') as completed,
          t.module
        FROM js_concepts c
        JOIN js_topics t ON t.id = c.topic_id
        LEFT JOIN js_notes jn ON jn.concept_id = c.id AND jn.user_id = $1
        GROUP BY t.module
      `, [userId]),

      // Behavioral progress
      pool.query(`
        SELECT COUNT(bq.id) as total,
          COUNT(ba.id) as answered
        FROM behavioral_questions bq
        LEFT JOIN behavioral_answers ba ON ba.question_id = bq.id AND ba.user_id = $1
      `, [userId]),
    ]);

    res.json({
      overall: overall.rows[0],
      by_topic: byTopic.rows,
      by_difficulty: byDifficulty.rows,
      recent_activity: recentActivity.rows,
      solve_time: solveTime.rows[0],
      top_mistakes: mistakeStats.rows,
      sd_progress: sdProgress.rows[0],
      lld_progress: lldProgress.rows[0],
      js_progress: jsProgress.rows,
      behavioral_progress: behavioralProgress.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getRecentlySolved = async (req, res) => {
  const userId = req.user.id;
  const { days = 7 } = req.query;
  try {
    const result = await pool.query(`
      SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name,
        up.solved_at, up.solve_time_seconds
      FROM user_progress up
      JOIN problems p ON p.id = up.problem_id
      JOIN topics t ON t.id = p.topic_id
      WHERE up.user_id = $1 AND up.status = 'solved'
        AND up.solved_at >= NOW() - ($2 || ' days')::INTERVAL
      ORDER BY up.solved_at DESC
    `, [userId, days]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getOverallProgress, getRecentlySolved };
