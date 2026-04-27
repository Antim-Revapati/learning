import { useState } from 'react';
import api from '../../utils/api';
import { Map, Edit2, Check, X, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const ApproachSection = ({ problemSlug }) => {
  const [approach, setApproach] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');

  const loadApproach = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/problems/${problemSlug}/approach/generate`);
      setApproach(res.data);
      setLoaded(true);
    } catch {
      toast.error('Failed to generate approach');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = () => {
    setEditContent(approach.content);
    setEditing(true);
  };

  const saveEdit = async () => {
    try {
      const res = await api.put(`/problems/${problemSlug}/approach`, { content: editContent });
      setApproach(res.data);
      setEditing(false);
      toast.success('Approach updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="ai-section-body">
      {!loaded ? (
        <div className="ai-empty">
          <Map size={20} color="var(--accent)" />
          <p>Get a step-by-step approach guide when you're stuck and don't know where to start.</p>
          <button className="btn btn-primary btn-sm" onClick={loadApproach} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Sparkles size={14} /> Generate Approach</>}
          </button>
        </div>
      ) : (
        <div className="approach-content">
          <div className="ai-section-actions">
            {approach?.is_ai_generated && <span className="ai-badge">AI Generated</span>}
            {!approach?.is_ai_generated && <span className="ai-badge edited">Edited</span>}
            {editing ? (
              <>
                <button className="btn btn-primary btn-sm" onClick={saveEdit}><Check size={13} /> Save</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}><X size={13} /></button>
              </>
            ) : (
              <button className="btn btn-ghost btn-sm" onClick={startEdit}><Edit2 size={13} /> Edit</button>
            )}
          </div>

          {editing ? (
            <textarea
              className="approach-edit"
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              rows={12}
            />
          ) : (
            <div className="approach-text">
              {approach?.content?.split('\n').map((line, i) => (
                <p key={i} className={line.match(/^\d+\./) ? 'approach-step' : 'approach-line'}>
                  {line}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ApproachSection;
