import { useState } from 'react';
import api from '../../utils/api';
import { Lightbulb, Eye, EyeOff, RefreshCw, Edit2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import './AiSection.css';

const HintsSection = ({ problemSlug }) => {
  const [hints, setHints] = useState([]);
  const [revealed, setRevealed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  const loadHints = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/problems/${problemSlug}/hints/generate`);
      setHints(res.data);
      setLoaded(true);
      setRevealed(0);
    } catch {
      toast.error('Failed to load hints');
    } finally {
      setLoading(false);
    }
  };

  const revealNext = () => {
    if (revealed < hints.length) setRevealed(r => r + 1);
  };

  const startEdit = (hint) => {
    setEditingId(hint.id);
    setEditContent(hint.content);
  };

  const saveEdit = async (hintId) => {
    try {
      const res = await api.put(`/hints/${hintId}`, { content: editContent });
      setHints(prev => prev.map(h => h.id === hintId ? res.data : h));
      setEditingId(null);
      toast.success('Hint updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="ai-section-body">
      {!loaded ? (
        <div className="ai-empty">
          <Lightbulb size={20} color="var(--accent)" />
          <p>Get progressive hints — reveals one at a time so you don't spoil the solution.</p>
          <button className="btn btn-primary btn-sm" onClick={loadHints} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Lightbulb size={14} /> Load Hints</>}
          </button>
        </div>
      ) : (
        <div className="hints-list">
          {hints.map((hint, idx) => (
            <div key={hint.id} className={`hint-item ${idx < revealed ? 'revealed' : 'hidden'}`}>
              <div className="hint-header">
                <span className="hint-label">Hint {idx + 1}</span>
                {idx < revealed && !hint.is_ai_generated && (
                  <span className="ai-badge edited">Edited</span>
                )}
                {idx < revealed && hint.is_ai_generated && (
                  <span className="ai-badge">AI</span>
                )}
                {idx < revealed && (
                  editingId === hint.id ? (
                    <div className="hint-edit-actions">
                      <button className="btn btn-ghost btn-icon" onClick={() => saveEdit(hint.id)}><Check size={13} /></button>
                      <button className="btn btn-ghost btn-icon" onClick={() => setEditingId(null)}><X size={13} /></button>
                    </div>
                  ) : (
                    <button className="btn btn-ghost btn-icon" onClick={() => startEdit(hint)}><Edit2 size={13} /></button>
                  )
                )}
              </div>

              {idx < revealed ? (
                editingId === hint.id ? (
                  <textarea
                    className="hint-edit-input"
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    rows={3}
                  />
                ) : (
                  <p className="hint-content">{hint.content}</p>
                )
              ) : (
                <div className="hint-locked">
                  <EyeOff size={14} />
                  <span>Locked</span>
                </div>
              )}
            </div>
          ))}

          {revealed < hints.length && (
            <button className="btn btn-secondary btn-sm reveal-btn" onClick={revealNext}>
              <Eye size={14} /> Reveal Hint {revealed + 1}
            </button>
          )}
          {revealed === hints.length && revealed > 0 && (
            <p className="hints-done">All hints revealed. Try solving now!</p>
          )}
        </div>
      )}
    </div>
  );
};

export default HintsSection;
