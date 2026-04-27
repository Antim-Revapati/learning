import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Trophy, Flame, CheckCircle2, TrendingUp, Clock, AlertTriangle, Server, Layers, Code2, MessageSquare } from 'lucide-react';
import './Progress.css';

const formatTime = (s) => {
  if (!s || s === 0) return '—';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
};

// Activity calendar - GitHub style
const ActivityCalendar = ({ activity }) => {
  const weeks = [];
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 364);

  // Build map of date -> count
  const activityMap = {};
  (activity || []).forEach(a => {
    activityMap[a.date] = parseInt(a.problems_touched || 0);
  });

  // Build 53 weeks of 7 days
  let current = new Date(start);
  let week = [];
  for (let i = 0; i < 365; i++) {
    const dateStr = current.toISOString().split('T')[0];
    const count = activityMap[dateStr] || 0;
    week.push({ date: dateStr, count });
    if (week.length === 7 || i === 364) {
      weeks.push([...week]);
      week = [];
    }
    current.setDate(current.getDate() + 1);
  }

  const getColor = (count) => {
    if (count === 0) return 'var(--bg-hover)';
    if (count === 1) return 'var(--green-dim)';
    if (count <= 3) return '#00b8a360';
    if (count <= 5) return '#00b8a390';
    return 'var(--green)';
  };

  return (
    <div className="activity-calendar">
      <div className="cal-weeks">
        {weeks.map((week, wi) => (
          <div key={wi} className="cal-week">
            {week.map((day, di) => (
              <div
                key={di}
                className="cal-day"
                style={{ background: getColor(day.count) }}
                title={`${day.date}: ${day.count} problems`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="cal-legend">
        <span>Less</span>
        {[0, 1, 3, 5, 7].map(n => (
          <div key={n} className="cal-day" style={{ background: getColor(n) }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
};

// Module progress card
const ModuleCard = ({ icon: Icon, label, color, total, completed, attempted, path, navigate }) => {
  const pct = total ? Math.round((parseInt(completed || 0) / parseInt(total)) * 100) : 0;
  return (
    <div className="module-card" onClick={() => navigate(path)} style={{ cursor: 'pointer' }}>
      <div className="module-card-header">
        <div className="module-icon" style={{ background: color + '20', color }}>
          <Icon size={18} />
        </div>
        <div>
          <div className="module-label">{label}</div>
          <div className="module-count">{completed}/{total} completed</div>
        </div>
        <div className="module-pct" style={{ color }}>{pct}%</div>
      </div>
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
};

const Progress = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/progress').then(res => setData(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!data) return <div className="empty-state"><p>Failed to load progress. Try refreshing.</p></div>;

  const overall = data?.overall;
  const totalSolved = parseInt(overall?.solved || 0);
  const totalProblems = parseInt(overall?.total_problems || 0);
  const solvedPct = totalProblems ? Math.round((totalSolved / totalProblems) * 100) : 0;

  const jsProgress = data?.js_progress || [];
  const jsData = jsProgress.find(j => j.module === 'js') || { total: 0, completed: 0 };
  const reactData = jsProgress.find(j => j.module === 'react') || { total: 0, completed: 0 };

  return (
    <div className="progress-page">
      <div className="page-header">
        <h1>My Progress</h1>
        <p className="page-subtitle">Track your journey to FAANG</p>
      </div>

      {/* DSA Hero */}
      <div className="progress-hero card">
        <div className="hero-circle">
          <svg viewBox="0 0 120 120" style={{ width: 110, height: 110 }}>
            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="8" />
            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 50}`}
              strokeDashoffset={`${2 * Math.PI * 50 * (1 - solvedPct / 100)}`}
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
          </svg>
          <div className="hero-circle-text">
            <span className="hero-pct">{solvedPct}%</span>
            <span className="hero-sub">DSA</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <CheckCircle2 size={18} color="var(--green)" />
            <div><span className="hs-val">{totalSolved}</span><span className="hs-label">Solved</span></div>
          </div>
          <div className="hero-stat">
            <Trophy size={18} color="var(--accent)" />
            <div><span className="hs-val">{parseInt(overall?.attempted || 0)}</span><span className="hs-label">Attempted</span></div>
          </div>
          <div className="hero-stat">
            <TrendingUp size={18} color="var(--blue)" />
            <div><span className="hs-val">{parseInt(overall?.revision || 0)}</span><span className="hs-label">Revision</span></div>
          </div>
        </div>
      </div>

      {/* All Modules Overview */}
      <div className="progress-section">
        <h2>All Modules</h2>
        <div className="modules-grid">
          <ModuleCard icon={Code2} label="DSA Problems" color="var(--accent)"
            total={totalProblems} completed={totalSolved} navigate={navigate} path="/roadmap" />
          <ModuleCard icon={Server} label="System Design" color="var(--blue)"
            total={data?.sd_progress?.total || 0} completed={data?.sd_progress?.completed || 0}
            navigate={navigate} path="/system-design" />
          <ModuleCard icon={Layers} label="LLD" color="var(--green)"
            total={data?.lld_progress?.total || 0} completed={data?.lld_progress?.completed || 0}
            navigate={navigate} path="/lld" />
          <ModuleCard icon={Code2} label="JavaScript" color="var(--yellow)"
            total={jsData.total} completed={jsData.completed} navigate={navigate} path="/js" />
          <ModuleCard icon={Code2} label="React.js" color="var(--blue)"
            total={reactData.total} completed={reactData.completed} navigate={navigate} path="/react" />
          <ModuleCard icon={MessageSquare} label="Behavioral" color="var(--red)"
            total={data?.behavioral_progress?.total || 0}
            completed={data?.behavioral_progress?.answered || 0}
            navigate={navigate} path="/behavioral" />
        </div>
      </div>

      {/* Activity Calendar */}
      <div className="card">
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
          <Flame size={16} color="var(--green)" style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Activity — Last 365 Days
        </h2>
        <ActivityCalendar activity={data?.recent_activity} />
      </div>

      {/* Solve Time */}
      {data?.solve_time && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Clock size={16} color="var(--accent)" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Average Solve Time</h2>
          </div>
          <div className="solve-time-grid">
            {[
              { label: 'Easy', val: data.solve_time.avg_easy, target: '15m', color: 'var(--green)' },
              { label: 'Medium', val: data.solve_time.avg_medium, target: '30m', color: 'var(--yellow)' },
              { label: 'Hard', val: data.solve_time.avg_hard, target: '45m', color: 'var(--red)' },
            ].map(({ label, val, target, color }) => (
              <div key={label} className="solve-time-card">
                <span className={`badge badge-${label.toLowerCase()}`}>{label}</span>
                <div className="solve-time-val" style={{ color }}>{formatTime(parseInt(val || 0))}</div>
                <div className="solve-time-target">Target: {target}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Mistakes */}
      {data?.top_mistakes?.length > 0 && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <AlertTriangle size={16} color="var(--yellow)" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Top Mistake Patterns</h2>
          </div>
          <div className="mistake-bars">
            {data.top_mistakes.map((m, i) => {
              const max = parseInt(data.top_mistakes[0].count);
              const pct = Math.round((parseInt(m.count) / max) * 100);
              return (
                <div key={i} className="mistake-bar-row">
                  <span className="mistake-bar-label">{m.mistake_type}</span>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: 'var(--yellow)' }} />
                  </div>
                  <span className="mistake-bar-count">{m.count}x</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Difficulty Breakdown */}
      <div className="progress-section">
        <h2>DSA Difficulty Breakdown</h2>
        <div className="diff-cards">
          {['Easy', 'Medium', 'Hard'].map(diff => {
            const stat = data?.by_difficulty?.find(d => d.difficulty === diff);
            const total = parseInt(stat?.total || 0);
            const solved = parseInt(stat?.solved || 0);
            const pct = total ? Math.round((solved / total) * 100) : 0;
            const color = diff === 'Easy' ? 'var(--green)' : diff === 'Medium' ? 'var(--yellow)' : 'var(--red)';
            return (
              <div key={diff} className="diff-card">
                <span className={`badge badge-${diff.toLowerCase()}`}>{diff}</span>
                <div className="diff-circle-wrap">
                  <svg viewBox="0 0 80 80" style={{ width: 80, height: 80 }}>
                    <circle cx="40" cy="40" r="32" fill="none" stroke="var(--border)" strokeWidth="6" />
                    <circle cx="40" cy="40" r="32" fill="none" stroke={color} strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 32}`}
                      strokeDashoffset={`${2 * Math.PI * 32 * (1 - pct / 100)}`}
                      transform="rotate(-90 40 40)" />
                  </svg>
                  <div className="diff-circle-text">
                    <span>{solved}</span><span style={{ fontSize: 10, color: 'var(--text-muted)' }}>/{total}</span>
                  </div>
                </div>
                {stat?.avg_solve_time > 0 && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>avg {formatTime(parseInt(stat.avg_solve_time))}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Topic Breakdown */}
      <div className="progress-section">
        <h2>Topic Breakdown</h2>
        <div className="topic-breakdown">
          {(data?.by_topic || []).map(topic => {
            const total = parseInt(topic.total || 0);
            const solved = parseInt(topic.solved || 0);
            const pct = total ? Math.round((solved / total) * 100) : 0;
            return (
              <div key={topic.id} className="topic-breakdown-row" onClick={() => navigate(`/roadmap/${topic.slug}`)}>
                <span className="tbr-name">{topic.name}</span>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="tbr-count">{solved}/{total}</span>
                <span className="tbr-pct">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Progress;
