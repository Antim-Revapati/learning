import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ChevronLeft, CheckCircle2, Circle, Clock } from 'lucide-react';
import './LLD.css';

const LLDList = () => {
  const { topicSlug } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/lld/topics/${topicSlug}/questions`).then(res => setQuestions(res.data)).finally(() => setLoading(false));
  }, [topicSlug]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const topicName = questions[0]?.topic_name || '';

  return (
    <div style={{ maxWidth: 900 }}>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 8 }} onClick={() => navigate('/lld')}>
            ← Back to LLD
          </button>
          <h1>{topicName}</h1>
          <p className="page-subtitle">{questions.length} questions</p>
        </div>
      </div>

      <div className="lld-question-list">
        {questions.map(q => {
          const companies = typeof q.companies === 'string' ? JSON.parse(q.companies) : (q.companies || []);
          const StatusIcon = q.status === 'completed' ? CheckCircle2 : q.status === 'attempted' ? Clock : Circle;
          const statusColor = q.status === 'completed' ? 'var(--green)' : q.status === 'attempted' ? 'var(--yellow)' : 'var(--text-muted)';
          return (
            <div key={q.id} className="lld-question-row" onClick={() => navigate(`/lld/question/${q.slug}`)}>
              <StatusIcon size={16} color={statusColor} style={{ flexShrink: 0 }} />
              <div className="lld-question-info">
                <span className="lld-question-title">{q.title}</span>
                <span className="lld-question-desc">{q.description?.slice(0, 100)}...</span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                <span className={`badge badge-${q.difficulty?.toLowerCase()}`}>{q.difficulty}</span>
                {companies.slice(0, 2).map(c => <span key={c} className="tag tag-company">{c}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LLDList;
