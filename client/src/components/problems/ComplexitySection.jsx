import { useState } from 'react';
import api from '../../utils/api';
import { Clock, Database, Edit2, Check, X, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const ComplexitySection = ({ problemSlug }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/problems/${problemSlug}/complexity/generate`);
      setData(res.data);
      setLoaded(true);
    } catch {
      toast.error('Failed to generate complexity');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = () => {
    setForm({
      time_complexity: data.time_complexity,
      time_explanation: data.time_explanation,
      space_complexity: data.space_complexity,
      space_explanation: data.space_explanation,
    });
    setEditing(true);
  };

  const save = async () => {
    try {
      const res = await api.put(`/problems/${problemSlug}/complexity`, form);
      setData(res.data);
      setEditing(false);
      toast.success('Complexity updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="ai-section-body">
      {!loaded ? (
        <div className="ai-empty">
          <Clock size={20} color="var(--accent)" />
          <p>Understand the time and space complexity of the optimal solution.</p>
          <button className="btn btn-primary btn-sm" onClick={load} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Sparkles size={14} /> Analyze Complexity</>}
          </button>
        </div>
      ) : (
        <div className="complexity-content">
          <div className="ai-section-actions">
            {data?.is_ai_generated && <span className="ai-badge">AI Generated</span>}
            {!data?.is_ai_generated && <span className="ai-badge edited">Edited</span>}
            {editing ? (
              <>
                <button className="btn btn-primary btn-sm" onClick={save}><Check size={13} /> Save</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}><X size={13} /></button>
              </>
            ) : (
              <button className="btn btn-ghost btn-sm" onClick={startEdit}><Edit2 size={13} /> Edit</button>
            )}
          </div>

          {editing ? (
            <div className="complexity-edit-form">
              <div className="complexity-edit-row">
                <label>Time Complexity</label>
                <input value={form.time_complexity} onChange={e => setForm(f => ({ ...f, time_complexity: e.target.value }))} placeholder="O(n)" />
                <textarea rows={2} value={form.time_explanation} onChange={e => setForm(f => ({ ...f, time_explanation: e.target.value }))} placeholder="Explanation..." />
              </div>
              <div className="complexity-edit-row">
                <label>Space Complexity</label>
                <input value={form.space_complexity} onChange={e => setForm(f => ({ ...f, space_complexity: e.target.value }))} placeholder="O(1)" />
                <textarea rows={2} value={form.space_explanation} onChange={e => setForm(f => ({ ...f, space_explanation: e.target.value }))} placeholder="Explanation..." />
              </div>
            </div>
          ) : (
            <div className="complexity-cards">
              <div className="complexity-card">
                <div className="complexity-card-header">
                  <Clock size={16} color="var(--accent)" />
                  <span>Time Complexity</span>
                </div>
                <div className="complexity-value">{data?.time_complexity}</div>
                <p className="complexity-explanation">{data?.time_explanation}</p>
              </div>
              <div className="complexity-card">
                <div className="complexity-card-header">
                  <Database size={16} color="var(--blue)" />
                  <span>Space Complexity</span>
                </div>
                <div className="complexity-value" style={{ color: 'var(--blue)' }}>{data?.space_complexity}</div>
                <p className="complexity-explanation">{data?.space_explanation}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ComplexitySection;
