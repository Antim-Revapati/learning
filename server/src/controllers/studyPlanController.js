const pool = require('../config/db');

const generatePlan = async (req, res) => {
  const { target_company, interview_date, daily_target } = req.body;
  const userId = req.user.id;
  try {
    const today = new Date();
    const target = new Date(interview_date);
    const daysLeft = Math.max(1, Math.floor((target - today) / (1000 * 60 * 60 * 24)));

    // Get unsolved problems prioritized by company and difficulty
    let problemQuery = `
      SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name, t.order_index
      FROM problems p
      JOIN topics t ON t.id = p.topic_id
      LEFT JOIN user_progress up ON up.problem_id=p.id AND up.user_id=$1
      WHERE COALESCE(up.status,'unseen') NOT IN ('solved')
    `;
    const params = [userId];

    if (target_company) {
      problemQuery += ` AND p.id IN (
        SELECT pt.problem_id FROM problem_tags pt
        JOIN tags tg ON tg.id=pt.tag_id
        WHERE tg.name=$2 AND tg.type='company'
      )`;
      params.push(target_company);
    }

    problemQuery += ` ORDER BY
      CASE p.difficulty WHEN 'Easy' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END,
      t.order_index, p.order_index`;

    const problems = await pool.query(problemQuery, params);

    // Build day-by-day plan
    const plan = [];
    let problemIdx = 0;
    const allProblems = problems.rows;

    for (let day = 1; day <= Math.min(daysLeft, 90); day++) {
      const date = new Date(today);
      date.setDate(date.getDate() + day);
      const dayProblems = [];

      for (let i = 0; i < daily_target && problemIdx < allProblems.length; i++, problemIdx++) {
        dayProblems.push({
          id: allProblems[problemIdx].id,
          title: allProblems[problemIdx].title,
          slug: allProblems[problemIdx].slug,
          difficulty: allProblems[problemIdx].difficulty,
          topic: allProblems[problemIdx].topic_name,
        });
      }

      if (dayProblems.length > 0) {
        plan.push({
          day,
          date: date.toISOString().split('T')[0],
          problems: dayProblems,
          completed: false,
        });
      }
    }

    // Save plan
    const result = await pool.query(`
      INSERT INTO study_plans (user_id, target_company, interview_date, daily_target, plan_data)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT DO NOTHING RETURNING *
    `, [userId, target_company, interview_date, daily_target, JSON.stringify(plan)]);

    res.json({
      days_left: daysLeft,
      total_problems: allProblems.length,
      plan_days: plan.length,
      plan: plan.slice(0, 7), // return first 7 days
      daily_target,
      target_company,
      interview_date,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getRecommendations = async (req, res) => {
  const userId = req.user.id;
  try {
    // Get weak topics (most mistakes)
    const weakTopics = await pool.query(`
      SELECT t.slug, t.name, COUNT(ml.id) as mistake_count
      FROM mistake_logs ml
      JOIN problems p ON p.id=ml.problem_id
      JOIN topics t ON t.id=p.topic_id
      WHERE ml.user_id=$1
      GROUP BY t.slug, t.name
      ORDER BY mistake_count DESC LIMIT 3
    `, [userId]);

    // Get due spaced rep problems
    const due = await pool.query(`
      SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name, 'review' as reason
      FROM spaced_repetition sr
      JOIN problems p ON p.id=sr.problem_id
      JOIN topics t ON t.id=p.topic_id
      WHERE sr.user_id=$1 AND sr.next_review_date<=NOW()
      LIMIT 3
    `, [userId]);

    // Get problems from weak topics not yet solved
    let weakProblems = [];
    if (weakTopics.rows.length > 0) {
      const slugs = weakTopics.rows.map(t => t.slug);
      const wp = await pool.query(`
        SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name, 'weak_area' as reason
        FROM problems p
        JOIN topics t ON t.id=p.topic_id
        LEFT JOIN user_progress up ON up.problem_id=p.id AND up.user_id=$1
        WHERE t.slug = ANY($2) AND COALESCE(up.status,'unseen')='unseen'
        ORDER BY RANDOM() LIMIT 3
      `, [userId, slugs]);
      weakProblems = wp.rows;
    }

    // Get next unsolved problems in roadmap order
    const next = await pool.query(`
      SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name, 'next_in_roadmap' as reason
      FROM problems p
      JOIN topics t ON t.id=p.topic_id
      LEFT JOIN user_progress up ON up.problem_id=p.id AND up.user_id=$1
      WHERE COALESCE(up.status,'unseen')='unseen'
      ORDER BY t.order_index, p.order_index LIMIT 3
    `, [userId]);

    res.json({
      due_for_review: due.rows,
      weak_areas: weakProblems,
      next_in_roadmap: next.rows,
      weak_topics: weakTopics.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { generatePlan, getRecommendations };
