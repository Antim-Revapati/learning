import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Trophy, Flame, Target, TrendingUp, ArrowRight, CheckCircle2, Brain, Zap, Building2, Clock } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState(null);
  const [recentlySolved, setRecentlySolved] = useState([]);
  const [dueProblems, setDueProblems] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/progress'),
      api.get('/progress/recent?days=7'),
      api.get('/spaced-rep/due'),
      api.get('/streak'),
    ]).then(([prog, recent, due, str]) => {
      setProgress(prog.data);
      setRecentlySolved(recent.data);
      setDueProblems(due.data);
      setStreak(str.data);
    }).finally(() => setLoading(false));
  }, []);

  const useFreeze = async () => {
    try {
      await api.post('/streak/freeze');
      setStreak(s => ({ ...s, active_today: true, freezes_available: s.freezes_available - 1 }));
    } catch (err) {
      alert(err.response?.data?.error || 'No freezes available');
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const overall = progress?.overall;
  const totalSolved = parseInt(overall?.solved || 0);
  const totalProblems = parseInt(overall?.total_problems || 0);
  const solvedPct = totalProblems ? Math.round((totalSolved / totalProblems) * 100) : 0;

  const difficultyStats = {
    Easy: progress?.by_difficulty?.find(d => d.difficulty === 'Easy'),
    Medium: progress?.by_difficulty?.find(d => d.difficulty === 'Medium'),
    Hard: progress?.by_difficulty?.find(d => d.difficulty === 'Hard'),
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Keep grinding. FAANG is closer than you think.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{totalSolved}</span>
            <span className="stat-label">Problems Solved</span>
          </div>
          <div className="stat-progress">
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${solvedPct}%` }} />
            </div>
            <span className="stat-sub">{solvedPct}% of {totalProblems}</span>
          </div>
        </div>

        <div className="stat-card" style={{ cursor: streak && !streak.active_today ? 'pointer' : 'default' }}>
          <div className="stat-icon" style={{ background: 'var(--red-dim)', color: 'var(--red)' }}>
            <Flame size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{streak?.streak_days || 0}</span>
            <span className="stat-label">Day Streak</span>
          </div>
          {streak && !streak.active_today && streak.freezes_available > 0 && (
            <button className="btn btn-ghost btn-sm streak-freeze-btn" onClick={useFreeze}>
              🧊 Freeze ({streak.freezes_available})
            </button>
          )}
          {streak?.active_today && <span className="streak-active">✅ Active today</span>}
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--yellow-dim)', color: 'var(--yellow)' }}>
            <Target size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{parseInt(overall?.attempted || 0)}</span>
            <span className="stat-label">Attempted</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-dim)', color: 'var(--blue)' }}>
            <TrendingUp size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{dueProblems.length}</span>
            <span className="stat-label">Due for Review</span>
          </div>
        </div>
      </div>

      {/* Due for review */}
      {dueProblems.length > 0 && (
        <div className="card due-section">
          <div className="card-header">
            <h2>📅 Due for Review ({dueProblems.length})</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/flashcards')}>
              Start Review <ArrowRight size={14} />
            </button>
          </div>
          <div className="due-list">
            {dueProblems.slice(0, 5).map(p => (
              <div key={p.id} className="due-item" onClick={() => navigate(`/problem/${p.slug}`)}>
                <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
                <span className="due-title">{p.title}</span>
                <span className="due-topic">{p.topic_name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="quick-actions">
        <button className="quick-action-btn" onClick={() => navigate('/pattern')}>
          <Brain size={20} color="var(--accent)" />
          <span>Pattern Mode</span>
        </button>
        <button className="quick-action-btn" onClick={() => navigate('/flashcards')}>
          <Zap size={20} color="var(--yellow)" />
          <span>Flashcards</span>
        </button>
        <button className="quick-action-btn" onClick={() => navigate('/interview')}>
          <Clock size={20} color="var(--green)" />
          <span>Mock Interview</span>
        </button>
        <button className="quick-action-btn" onClick={() => navigate('/companies')}>
          <Building2 size={20} color="var(--blue)" />
          <span>Companies</span>
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2>Difficulty Breakdown</h2>
          </div>
          <div className="difficulty-stats">
            {['Easy', 'Medium', 'Hard'].map(diff => {
              const stat = difficultyStats[diff];
              const total = parseInt(stat?.total || 0);
              const solved = parseInt(stat?.solved || 0);
              const pct = total ? Math.round((solved / total) * 100) : 0;
              return (
                <div key={diff} className="diff-row">
                  <span className={`badge badge-${diff.toLowerCase()}`}>{diff}</span>
                  <div className="diff-bar">
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{
                        width: `${pct}%`,
                        background: diff === 'Easy' ? 'var(--green)' : diff === 'Medium' ? 'var(--yellow)' : 'var(--red)'
                      }} />
                    </div>
                  </div>
                  <span className="diff-count">{solved}/{total}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Recently Solved</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/problems')}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {recentlySolved.length === 0 ? (
            <div className="empty-state" style={{ padding: '20px' }}>
              <p>No problems solved this week. Start now!</p>
            </div>
          ) : (
            <div className="recent-list">
              {recentlySolved.slice(0, 8).map(p => (
                <div key={p.id} className="recent-item" onClick={() => navigate(`/problem/${p.slug}`)}>
                  <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
                  <span className="recent-title">{p.title}</span>
                  <span className="recent-topic">{p.topic_name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card topic-overview">
          <div className="card-header">
            <h2>Topic Progress</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/roadmap')}>
              Full roadmap <ArrowRight size={14} />
            </button>
          </div>
          <div className="topic-list">
            {(progress?.by_topic || []).map(topic => {
              const pct = parseInt(topic.total) ? Math.round((parseInt(topic.solved) / parseInt(topic.total)) * 100) : 0;
              return (
                <div key={topic.id} className="topic-row" onClick={() => navigate(`/roadmap/${topic.slug}`)}>
                  <div className="topic-row-header">
                    <span className="topic-row-name">{topic.name}</span>
                    <span className="topic-row-count">{topic.solved}/{topic.total}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
