import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ChevronRight, Lock, CheckCircle2 } from 'lucide-react';
import './Roadmap.css';

const Roadmap = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/topics').then(res => setTopics(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="roadmap">
      <div className="page-header">
        <div>
          <h1>DSA Roadmap</h1>
          <p className="page-subtitle">Pattern-based structured learning path — Striver sheet inspired</p>
        </div>
      </div>

      <div className="roadmap-list">
        {topics.map((topic, idx) => {
          const total = parseInt(topic.total_problems || 0);
          const solved = parseInt(topic.solved_count || 0);
          const pct = total ? Math.round((solved / total) * 100) : 0;
          const isUnlocked = idx === 0 || parseInt(topics[idx - 1]?.solved_count || 0) > 0;

          return (
            <div
              key={topic.id}
              className={`roadmap-item ${!isUnlocked ? 'locked' : ''}`}
              onClick={() => isUnlocked && navigate(`/roadmap/${topic.slug}`)}
            >
              <div className="roadmap-number">
                {solved === total && total > 0 ? (
                  <CheckCircle2 size={20} color="var(--green)" />
                ) : (
                  <span>{String(topic.order_index).padStart(2, '0')}</span>
                )}
              </div>

              <div className="roadmap-info">
                <div className="roadmap-title-row">
                  <h3>{topic.name}</h3>
                  {!isUnlocked && <Lock size={14} color="var(--text-muted)" />}
                </div>
                <p className="roadmap-desc">{topic.description}</p>
                <div className="roadmap-bar">
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="roadmap-count">{solved}/{total}</span>
                </div>
              </div>

              <ChevronRight size={16} color="var(--text-muted)" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Roadmap;
