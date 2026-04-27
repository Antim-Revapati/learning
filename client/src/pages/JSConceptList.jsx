import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import './JSConceptList.css';

const statusIcon = (s) => {
  if (s === 'completed') return <CheckCircle2 size={16} color="var(--green)" />;
  if (s === 'reading') return <Clock size={16} color="var(--yellow)" />;
  return <Circle size={16} color="var(--text-muted)" />;
};

const JSConceptList = () => {
  const { topicSlug } = useParams();
  const location = useLocation();
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Detect module from URL path
  const module = location.pathname.startsWith('/react') ? 'react' : 'js';

  useEffect(() => {
    api.get(`/js/topics/${topicSlug}/concepts`)
      .then(res => setConcepts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [topicSlug]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const topicName = concepts[0]?.topic_name || '';
  const completed = concepts.filter(c => c.status === 'completed').length;

  return (
    <div style={{ maxWidth: 900 }}>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 8 }}
            onClick={() => navigate(`/${module}`)}>
            ← Back to {module === 'react' ? 'React' : 'JavaScript'}
          </button>
          <h1>{topicName}</h1>
          <p className="page-subtitle">{completed}/{concepts.length} completed</p>
        </div>
      </div>

      {concepts.length === 0 ? (
        <div className="empty-state" style={{ padding: 60 }}>
          <p>No concepts found for this topic.</p>
        </div>
      ) : (
        <div className="concept-list">
          {concepts.map(c => (
            <div key={c.id} className="concept-row"
              onClick={() => navigate(`/${module}/concept/${c.slug}`)}>
              <div className="concept-status">{statusIcon(c.status)}</div>
              <div className="concept-info">
                <span className="concept-title">{c.title}</span>
                <span className="concept-desc">{c.description?.slice(0, 90)}...</span>
              </div>
              <span className={`badge badge-${c.difficulty?.toLowerCase()}`}>{c.difficulty}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JSConceptList;
