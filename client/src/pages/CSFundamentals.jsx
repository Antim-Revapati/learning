import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Monitor, Wifi, Database, Lightbulb, ChevronRight } from 'lucide-react';
import './CSFundamentals.css';

const MODULE_ICONS = {
  os: { icon: Monitor, color: 'var(--blue)' },
  networking: { icon: Wifi, color: 'var(--green)' },
  sql: { icon: Database, color: 'var(--accent)' },
  'interview-tips': { icon: Lightbulb, color: 'var(--yellow)' },
};

const CSFundamentals = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/cs/topics').then(res => setTopics(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const total = topics.reduce((a, t) => a + parseInt(t.total_concepts || 0), 0);
  const done = topics.reduce((a, t) => a + parseInt(t.completed || 0), 0);

  return (
    <div className="cs-page">
      <div className="page-header">
        <div>
          <h1>CS Fundamentals</h1>
          <p className="page-subtitle">OS, Networking, SQL, and Interview Strategies — the foundation every engineer needs</p>
        </div>
        <div className="stat-badge">{done}/{total} completed</div>
      </div>

      <div className="card cs-intro">
        <h3>🎓 Why CS Fundamentals Matter</h3>
        <p>Every FAANG interview tests OS concepts (threads, deadlock), networking (HTTP, TCP), and database knowledge (SQL, transactions). These are the "table stakes" — candidates who don't know them are eliminated in early rounds regardless of DSA skill.</p>
      </div>

      <div className="cs-topics-grid">
        {topics.map(topic => {
          const { icon: Icon, color } = MODULE_ICONS[topic.module] || MODULE_ICONS['interview-tips'];
          const total = parseInt(topic.total_concepts || 0);
          const completed = parseInt(topic.completed || 0);
          const pct = total ? Math.round((completed / total) * 100) : 0;
          return (
            <div key={topic.id} className="cs-topic-card" onClick={() => navigate(`/cs/${topic.slug}`)}>
              <div className="cs-topic-icon" style={{ background: color + '20', color }}>
                <Icon size={24} />
              </div>
              <h3>{topic.name}</h3>
              <p>{topic.description}</p>
              <div className="cs-topic-footer">
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="cs-count" style={{ color }}>{completed}/{total}</span>
                <ChevronRight size={14} color="var(--text-muted)" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default CSFundamentals;
