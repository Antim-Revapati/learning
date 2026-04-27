const pool = require('../config/db');

const globalSearch = async (req, res) => {
  const { q } = req.query;
  const userId = req.user.id;

  if (!q || q.trim().length < 2) {
    return res.json({ problems: [], sd_questions: [], notes: [], js_concepts: [], case_studies: [] });
  }

  const query = `%${q.trim()}%`;

  try {
    const [problems, sdQuestions, notes, jsConcepts, caseStudies] = await Promise.all([
      pool.query(`
        SELECT p.id, p.title, p.slug, p.difficulty, t.name as topic_name,
          COALESCE(up.status, 'unseen') as status, 'problem' as type
        FROM problems p
        JOIN topics t ON t.id = p.topic_id
        LEFT JOIN user_progress up ON up.problem_id = p.id AND up.user_id = $1
        WHERE p.title ILIKE $2 OR p.description ILIKE $2
        ORDER BY CASE WHEN p.title ILIKE $2 THEN 0 ELSE 1 END
        LIMIT 8
      `, [userId, query]),

      pool.query(`
        SELECT q.id, q.title, q.slug, q.difficulty, t.name as topic_name,
          COALESCE(sn.status, 'unseen') as status, 'system-design' as type
        FROM sd_questions q
        JOIN sd_topics t ON t.id = q.topic_id
        LEFT JOIN sd_notes sn ON sn.question_id = q.id AND sn.user_id = $1
        WHERE q.title ILIKE $2 OR q.description ILIKE $2
        ORDER BY CASE WHEN q.title ILIKE $2 THEN 0 ELSE 1 END
        LIMIT 5
      `, [userId, query]),

      pool.query(`
        SELECT n.id, n.content, n.title, n.type, n.created_at,
          p.title as problem_title, p.slug as problem_slug
        FROM notes n
        JOIN problems p ON p.id = n.problem_id
        WHERE n.user_id = $1 AND (n.content ILIKE $2 OR n.title ILIKE $2)
        ORDER BY n.created_at DESC
        LIMIT 5
      `, [userId, query]),

      pool.query(`
        SELECT c.id, c.title, c.slug, c.difficulty, t.name as topic_name,
          COALESCE(jn.status, 'unseen') as status,
          CASE WHEN t.module = 'react' THEN 'react' ELSE 'js' END as type
        FROM js_concepts c
        JOIN js_topics t ON t.id = c.topic_id
        LEFT JOIN js_notes jn ON jn.concept_id = c.id AND jn.user_id = $1
        WHERE c.title ILIKE $2 OR c.description ILIKE $2
        ORDER BY CASE WHEN c.title ILIKE $2 THEN 0 ELSE 1 END
        LIMIT 5
      `, [userId, query]),

      pool.query(`
        SELECT cs.id, cs.title, cs.slug, cs.company, cs.difficulty,
          cs.category as topic_name,
          COALESCE(csn.status, 'unseen') as status, 'case-study' as type
        FROM case_studies cs
        LEFT JOIN case_study_notes csn ON csn.case_study_id = cs.id AND csn.user_id = $1
        WHERE cs.title ILIKE $2 OR cs.description ILIKE $2
        ORDER BY CASE WHEN cs.title ILIKE $2 THEN 0 ELSE 1 END
        LIMIT 4
      `, [userId, query]),
    ]);

    const total = problems.rows.length + sdQuestions.rows.length +
                  notes.rows.length + jsConcepts.rows.length + caseStudies.rows.length;

    res.json({
      problems: problems.rows,
      sd_questions: sdQuestions.rows,
      notes: notes.rows,
      js_concepts: jsConcepts.rows,
      case_studies: caseStudies.rows,
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Search failed' });
  }
};

module.exports = { globalSearch };
