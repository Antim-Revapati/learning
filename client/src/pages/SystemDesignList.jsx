import './SystemDesignList.css';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ChevronLeft, CheckCircle2, Circle, Clock } from 'lucide-react';

const SystemDesignList = () => {
  const { topicSlug } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/system-design/topics/${topicSlug}/questions`).then(res => setQuestions(res.data)).finally(() => setLoading(false));
  }, [topicSlug]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const topicName = questions[0]?.topic_name || topicSlug;

  return (
    <div style={{ maxWidth: 800 }}>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 8 }} onClick={() => navigate('/system-design')}>
            ← Back to System Design
          </button>
          <h1>{topicName}</h1>
          <p className="page-subtitle">{questions.length} questions</p>
        </div>
      </div>

      <div className="problems-table">
        <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 120px', gap: 12, padding: '10px 16px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
          <span>Status</span><span>Question</span><span>Difficulty</span><span>Companies</span>
        </div>

        {questions.map(q => {
          const companies = typeof q.companies === 'string' ? JSON.parse(q.companies) : (q.companies || []);
          const StatusIcon = q.status === 'completed' ? CheckCircle2 : q.status === 'attempted' ? Clock : Circle;
          const statusColor = q.status === 'completed' ? 'var(--green)' : q.status === 'attempted' ? 'var(--yellow)' : 'var(--text-muted)';
          return (
            <div key={q.id}
              style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 120px', gap: 12, padding: '12px 16px', borderBottom: '1px solid var(--border)', alignItems: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
              className="problem-row"
              onClick={() => navigate(`/system-design/question/${q.slug}`)}
            >
              <StatusIcon size={16} color={statusColor} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>{q.title}</span>
              <span className={`badge badge-${q.difficulty?.toLowerCase()}`}>{q.difficulty}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {companies.slice(0, 2).map(c => <span key={c} className="tag tag-company">{c}</span>)}
                {companies.length > 2 && <span className="tag">+{companies.length - 2}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SystemDesignList;
