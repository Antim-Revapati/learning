const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const { register, login, getMe, updateTelegram, updateProfile, changePassword } = require('../controllers/authController');
const { getAllTopics, getTopicBySlug } = require('../controllers/topicsController');
const { getProblemsByTopic, getProblemBySlug, updateProblemStatus, getAllProblems } = require('../controllers/problemsController');
const { getSolutionsByProblem, createSolution, updateSolution, deleteSolution, addTooltip, updateTooltip, deleteTooltip } = require('../controllers/solutionsController');
const { getNotesByProblem, createNote, updateNote, deleteNote } = require('../controllers/notesController');
const { getOverallProgress, getRecentlySolved } = require('../controllers/progressController');
const { sendRevision, getRevisionHistory } = require('../controllers/revisionController');
const { getHints, generateHints, updateHint, getApproach, generateApproach, updateApproach, getComplexity, generateComplexity, updateComplexity, getQuiz, generateQuiz, submitQuizAnswer } = require('../controllers/aiController');
const { logMistake, getMistakes, getMistakeStats } = require('../controllers/mistakeController');
const { getDueProblems, scheduleReview } = require('../controllers/spacedRepController');
const { submitPatternGuess, getPatternStats, getPatternProblems } = require('../controllers/patternController');
const { startSession, completeSession, getSessions } = require('../controllers/interviewController');
const { getAllCompanies, getCompanyProblems } = require('../controllers/companyController');
const { getStreak, useFreeze } = require('../controllers/streakController');
const { getTopicNotes, createTopicNote, updateTopicNote, deleteTopicNote } = require('../controllers/topicNotesController');
const { getTopics: getSDTopics, getQuestions: getSDQuestions, getQuestion: getSDQuestion, saveNote: saveSDNote } = require('../controllers/systemDesignController');
const { getQuestions: getBQs, saveAnswer: saveBQAnswer, getCategories: getBQCategories } = require('../controllers/behavioralController');
const { generatePlan, getRecommendations } = require('../controllers/studyPlanController');
const { getExperiences, createExperience, deleteExperience } = require('../controllers/interviewExpController');
const { globalSearch } = require('../controllers/searchController');
const { getAll: getSQLProblems, getOne: getSQLProblem, saveAttempt: saveSQLAttempt } = require('../controllers/sqlController');
const { getAll: getCompanyGuides, getOne: getCompanyGuide } = require('../controllers/companyGuideController');
const { getTopics: getCSTopics, getConcepts: getCSConcepts, getConcept: getCSConcept, saveNote: saveCSNote } = require('../controllers/csController');
const { getAll: getCaseStudies, getOne: getCaseStudy, saveNote: saveCaseNote } = require('../controllers/caseStudyController');
const { getTopics: getJSTopics, getConcepts: getJSConcepts, getConcept: getJSConcept, saveNote: saveJSNote } = require('../controllers/jsController');
const { getTopics: getLLDTopics, getQuestions: getLLDQuestions, getQuestion: getLLDQuestion, saveNote: saveLLDNote } = require('../controllers/lldController');

// Auth
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', auth, getMe);
router.put('/auth/telegram', auth, updateTelegram);

// Topics
router.get('/topics', auth, getAllTopics);
router.get('/topics/:slug', auth, getTopicBySlug);
router.get('/topics/:topicSlug/notes', auth, getTopicNotes);
router.post('/topics/:topicSlug/notes', auth, createTopicNote);
router.put('/topic-notes/:noteId', auth, updateTopicNote);
router.delete('/topic-notes/:noteId', auth, deleteTopicNote);

// Problems
router.get('/problems', auth, getAllProblems);
router.get('/problems/topic/:topicSlug', auth, getProblemsByTopic);
router.get('/problems/:slug', auth, getProblemBySlug);
router.put('/problems/:slug/status', auth, updateProblemStatus);

// Solutions + Tooltips
router.get('/problems/:problemSlug/solutions', auth, getSolutionsByProblem);
router.post('/problems/:problemSlug/solutions', auth, createSolution);
router.put('/solutions/:solutionId', auth, updateSolution);
router.delete('/solutions/:solutionId', auth, deleteSolution);
router.post('/solutions/:solutionId/tooltips', auth, addTooltip);
router.put('/tooltips/:tooltipId', auth, updateTooltip);
router.delete('/tooltips/:tooltipId', auth, deleteTooltip);

// Problem Notes
router.get('/problems/:problemSlug/notes', auth, getNotesByProblem);
router.post('/problems/:problemSlug/notes', auth, createNote);
router.put('/notes/:noteId', auth, updateNote);
router.delete('/notes/:noteId', auth, deleteNote);

// Progress
router.get('/progress', auth, getOverallProgress);
router.get('/progress/recent', auth, getRecentlySolved);

// Revision
router.post('/revision/:period', auth, sendRevision);
router.get('/revision/history', auth, getRevisionHistory);

// AI
router.get('/problems/:slug/hints', auth, getHints);
router.post('/problems/:slug/hints/generate', auth, generateHints);
router.put('/hints/:hintId', auth, updateHint);
router.get('/problems/:slug/approach', auth, getApproach);
router.post('/problems/:slug/approach/generate', auth, generateApproach);
router.put('/problems/:slug/approach', auth, updateApproach);
router.get('/problems/:slug/complexity', auth, getComplexity);
router.post('/problems/:slug/complexity/generate', auth, generateComplexity);
router.put('/problems/:slug/complexity', auth, updateComplexity);
router.get('/problems/:slug/quiz', auth, getQuiz);
router.post('/problems/:slug/quiz/generate', auth, generateQuiz);
router.post('/quiz/:quizId/submit', auth, submitQuizAnswer);

// Mistakes
router.post('/mistakes', auth, logMistake);
router.get('/mistakes', auth, getMistakes);
router.get('/mistakes/stats', auth, getMistakeStats);

// Spaced Repetition
router.get('/spaced-rep/due', auth, getDueProblems);
router.post('/spaced-rep/schedule', auth, scheduleReview);

// Pattern Recognition
router.get('/pattern/problems', auth, getPatternProblems);
router.post('/pattern/guess', auth, submitPatternGuess);
router.get('/pattern/stats', auth, getPatternStats);

// Interview Simulator
router.post('/interview/start', auth, startSession);
router.put('/interview/:sessionId/complete', auth, completeSession);
router.get('/interview/sessions', auth, getSessions);

// Companies
router.get('/companies', auth, getAllCompanies);
router.get('/companies/:company/problems', auth, getCompanyProblems);

// Streak
router.get('/streak', auth, getStreak);
router.post('/streak/freeze', auth, useFreeze);

// System Design
router.get('/system-design/topics', auth, getSDTopics);
router.get('/system-design/topics/:topicSlug/questions', auth, getSDQuestions);
router.get('/system-design/questions/:slug', auth, getSDQuestion);
router.post('/system-design/questions/:slug/save', auth, saveSDNote);

// Behavioral
router.get('/behavioral/questions', auth, getBQs);
router.get('/behavioral/categories', auth, getBQCategories);
router.post('/behavioral/questions/:questionId/answer', auth, saveBQAnswer);

// Study Plan + Recommendations
router.post('/study-plan/generate', auth, generatePlan);
router.get('/recommendations', auth, getRecommendations);

// Interview Experiences
router.get('/interview-experiences', auth, getExperiences);
router.post('/interview-experiences', auth, createExperience);
router.delete('/interview-experiences/:id', auth, deleteExperience);

// Search
router.get('/search', auth, globalSearch);

// Profile management
router.put('/auth/profile', auth, updateProfile);
router.put('/auth/password', auth, changePassword);

// Complexity Drill
router.post('/complexity-drill', auth, async (req, res) => {
  const pool = require('../config/db');
  const { code_snippet, correct_time, correct_space, user_time, user_space, is_correct } = req.body;
  try {
    await pool.query(
      `INSERT INTO complexity_drill_attempts (user_id, code_snippet, correct_time, correct_space, user_time, user_space, is_correct)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [req.user.id, code_snippet, correct_time, correct_space, user_time, user_space, is_correct]
    );
    res.status(201).json({ message: 'Logged' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// LLD
router.get('/lld/topics', auth, getLLDTopics);
router.get('/lld/topics/:topicSlug/questions', auth, getLLDQuestions);
router.get('/lld/questions/:slug', auth, getLLDQuestion);
router.post('/lld/questions/:slug/save', auth, saveLLDNote);

// JS / React
router.get('/js/topics', auth, getJSTopics);
router.get('/js/topics/:topicSlug/concepts', auth, getJSConcepts);
router.get('/js/concepts/:slug', auth, getJSConcept);
router.post('/js/concepts/:slug/save', auth, saveJSNote);

// Case Studies
router.get('/case-studies', auth, getCaseStudies);
router.get('/case-studies/:slug', auth, getCaseStudy);
router.post('/case-studies/:slug/save', auth, saveCaseNote);

// SQL Practice
router.get('/sql/problems', auth, getSQLProblems);
router.get('/sql/problems/:slug', auth, getSQLProblem);
router.post('/sql/problems/:slug/attempt', auth, saveSQLAttempt);

// Company Guides
router.get('/company-guides', auth, getCompanyGuides);
router.get('/company-guides/:slug', auth, getCompanyGuide);

// CS Fundamentals (OS, Networking, SQL, Interview Tips)
router.get('/cs/topics', auth, getCSTopics);
router.get('/cs/topics/:topicSlug/concepts', auth, getCSConcepts);
router.get('/cs/concepts/:slug', auth, getCSConcept);
router.post('/cs/concepts/:slug/save', auth, saveCSNote);

// Company Guides
module.exports = router;
