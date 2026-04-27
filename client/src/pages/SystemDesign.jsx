import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Server, ChevronRight, CheckCircle2 } from 'lucide-react';
import './SystemDesign.css';

const SystemDesign = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/system-design/topics').then(res => setTopics(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const totalQ = topics.reduce((a, t) => a + parseInt(t.total_questions || 0), 0);
  const totalDone = topics.reduce((a, t) => a + parseInt(t.completed || 0), 0);

  return (
    <div className="sd-page">
      <div className="page-header">
        <div>
          <h1>System Design</h1>
          <p className="page-subtitle">Master the architecture interviews — essential for 50LPA+</p>
        </div>
        <div className="sd-overall">
          <span>{totalDone}/{totalQ} completed</span>
        </div>
      </div>

      <div className="sd-intro card">
        <h3>🏗️ Why System Design Matters</h3>
        <p>Every FAANG/50LPA interview has a system design round. It tests your ability to think at scale — millions of users, petabytes of data, 99.99% uptime. Most candidates fail here because they practice DSA but ignore design.</p>
        <p style={{ marginTop: 8 }}>Start with Fundamentals → then Classic Questions. Use the diagram tool to draw your architecture.</p>
      </div>

      <div className="sd-topics">
        {topics.map(topic => {
          const total = parseInt(topic.total_questions || 0);
          const done = parseInt(topic.completed || 0);
          const pct = total ? Math.round((done / total) * 100) : 0;
          return (
            <div key={topic.id} className="sd-topic-card"
              onClick={() => navigate(`/system-design/${topic.slug}`)}>
              <div className="sd-topic-header">
                <div className="sd-topic-icon">
                  <Server size={18} color="var(--accent)" />
                </div>
                <div className="sd-topic-info">
                  <h3>{topic.name}</h3>
                  <p>{topic.description}</p>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
              <div className="sd-topic-footer">
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="sd-count">{done}/{total}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SystemDesign;
