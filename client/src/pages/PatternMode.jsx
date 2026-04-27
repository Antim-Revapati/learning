import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Brain, Check, X, RefreshCw, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import './PatternMode.css';

const PATTERNS = [
  'Two Pointers', 'Sliding Window', 'Binary Search', 'BFS', 'DFS',
  'Dynamic Programming', 'Greedy', 'Monotonic Stack', 'Union Find',
  'Topological Sort', 'Prefix Sum', 'Subsets', 'Top K Elements',
  'Fast & Slow Pointers', 'In-place Reversal', 'Merge Intervals',
  'K-way Merge', 'Bitwise XOR', 'Two Heaps',
];

const PatternMode = () => {
  const [problems, setProblems] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionResults, setSessionResults] = useState([]);

  useEffect(() => {
    loadProblems();
    loadStats();
  }, []);

  const loadProblems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/pattern/problems');
      setProblems(res.data);
      setCurrent(0);
      setSelected(null);
      setResult(null);
      setSessionResults([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await api.get('/pattern/stats');
      setStats(res.data);
    } catch {}
  };

  const submitGuess = async (pattern) => {
    if (result) return;
    setSelected(pattern);
    try {
      const res = await api.post('/pattern/guess', {
        problem_id: problems[current].id,
        guessed_pattern: pattern,
      });
      setResult(res.data);
      setSessionResults(prev => [...prev, { ...problems[current], is_correct: res.data.is_correct }]);
    } catch {
      toast.error('Failed to submit');
    }
  };

  const next = () => {
    if (current < problems.length - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setResult(null);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const problem = problems[current];
  const sessionCorrect = sessionResults.filter(r => r.is_correct).length;

  return (
    <div className="pattern-page">
      <div className="page-header">
        <div>
          <h1>Pattern Recognition</h1>
          <p className="page-subtitle">Identify the pattern before seeing the solution</p>
        </div>
        {stats && (
          <div className="pattern-overall-stat">
            <Brain size={16} color="var(--accent)" />
            <span>{stats.overall?.accuracy || 0}% accuracy</span>
          </div>
        )}
      </div>

      <div className="pattern-layout">
        <div className="pattern-problem card">
          <div className="pattern-progress">
            <span>{current + 1} / {problems.length}</span>
            {sessionResults.length > 0 && (
              <span className="session-score">{sessionCorrect}/{sessionResults.length} correct this session</span>
            )}
          </div>

          <div className="pattern-problem-info">
            <h2>{problem?.title}</h2>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <span className={`badge badge-${problem?.difficulty?.toLowerCase()}`}>{problem?.difficulty}</span>
              <span className="tag">{problem?.topic_name}</span>
            </div>
            <p className="pattern-description">{problem?.description}</p>
          </div>

          {result && (
            <div className={`pattern-result ${result.is_correct ? 'correct' : 'incorrect'}`}>
              <div className="pattern-result-header">
                {result.is_correct ? <Check size={16} /> : <X size={16} />}
                <span>{result.is_correct ? 'Correct!' : 'Not quite'}</span>
              </div>
              <p>Correct patterns: <strong>{result.correct_patterns?.join(', ') || 'None tagged'}</strong></p>
              {current < problems.length - 1 ? (
                <button className="btn btn-primary btn-sm" onClick={next}>Next Problem →</button>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={loadProblems}>
                  <RefreshCw size={14} /> New Set
                </button>
              )}
            </div>
          )}
        </div>

        <div className="pattern-options">
          <p className="pattern-options-label">Select the pattern:</p>
          <div className="pattern-grid">
            {PATTERNS.map(pattern => {
              const isSelected = selected === pattern;
              const isCorrect = result?.correct_patterns?.includes(pattern);
              return (
                <button
                  key={pattern}
                  className={`pattern-btn ${isSelected ? 'selected' : ''} ${result && isCorrect ? 'correct' : ''} ${result && isSelected && !result.is_correct ? 'wrong' : ''}`}
                  onClick={() => submitGuess(pattern)}
                  disabled={!!result}
                >
                  {result && isCorrect && <Check size={12} />}
                  {result && isSelected && !result.is_correct && <X size={12} />}
                  {pattern}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {stats?.by_pattern?.length > 0 && (
        <div className="card pattern-stats-section">
          <h3><Target size={15} /> Your Pattern Accuracy</h3>
          <div className="pattern-stats-grid">
            {stats.by_pattern.slice(0, 8).map(p => {
              const acc = Math.round((parseInt(p.correct) / parseInt(p.attempts)) * 100);
              return (
                <div key={p.guessed_pattern} className="pattern-stat-row">
                  <span className="pattern-stat-name">{p.guessed_pattern}</span>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-bar-fill" style={{ width: `${acc}%`, background: acc >= 70 ? 'var(--green)' : acc >= 40 ? 'var(--yellow)' : 'var(--red)' }} />
                  </div>
                  <span className="pattern-stat-pct">{acc}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatternMode;
