import { useEffect, useState } from 'react';
import api from '../utils/api';
import { Plus, Trash2, X, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './InterviewExp.css';

const OUTCOMES = ['Got Offer', 'Rejected', 'Ghosted', 'Withdrew', 'Pending', 'Scheduled'];
const ROUNDS = ['Phone Screen', 'Online Assessment', 'Technical Round 1', 'Technical Round 2', 'System Design', 'Behavioral', 'Bar Raiser', 'Final Round'];

const AddExpForm = ({ onAdd, onClose }) => {
  const [form, setForm] = useState({ company: '', role: '', date: '', round: '', difficulty: '', outcome: '', notes: '', questions_asked: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.company) return toast.error('Company required');
    setSaving(true);
    try {
      const res = await api.post('/interview-experiences', {
        ...form,
        questions_asked: form.questions_asked ? form.questions_asked.split('\n').filter(Boolean) : [],
      });
      onAdd(res.data);
      toast.success('Experience logged!');
      onClose();
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="exp-form card">
      <div className="exp-form-header">
        <h3>Log Interview Experience</h3>
        <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={16} /></button>
      </div>
      <div className="exp-form-grid">
        <div className="form-group">
          <label>Company *</label>
          <input placeholder="e.g. Google" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Role</label>
          <input placeholder="e.g. SDE-2" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Round</label>
          <select value={form.round} onChange={e => setForm(f => ({ ...f, round: e.target.value }))}>
            <option value="">Select round</option>
            {ROUNDS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Difficulty</label>
          <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}>
            <option value="">Select</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
        <div className="form-group">
          <label>Outcome</label>
          <select value={form.outcome} onChange={e => setForm(f => ({ ...f, outcome: e.target.value }))}>
            <option value="">Select outcome</option>
            {OUTCOMES.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Questions Asked (one per line)</label>
        <textarea rows={4} placeholder="Two Sum&#10;LRU Cache&#10;Design a URL shortener" value={form.questions_asked} onChange={e => setForm(f => ({ ...f, questions_asked: e.target.value }))} style={{ width: '100%', resize: 'vertical' }} />
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea rows={3} placeholder="What was hard, what went well, what to improve..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} style={{ width: '100%', resize: 'vertical' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
          {saving ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Save Experience'}
        </button>
      </div>
    </div>
  );
};

const outcomeColor = (o) => {
  if (o === 'Got Offer') return 'var(--green)';
  if (o === 'Rejected') return 'var(--red)';
  if (o === 'Pending' || o === 'Scheduled') return 'var(--yellow)';
  return 'var(--text-muted)';
};

const InterviewExp = () => {
  const [experiences, setExperiences] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/interview-experiences').then(res => setExperiences(res.data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience?')) return;
    await api.delete(`/interview-experiences/${id}`);
    setExperiences(prev => prev.filter(e => e.id !== id));
    toast.success('Deleted');
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="exp-page">
      <div className="page-header">
        <div>
          <h1>Interview Experiences</h1>
          <p className="page-subtitle">Log what questions were asked — build your personal database</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Log Experience
        </button>
      </div>

      {showForm && <AddExpForm onAdd={e => setExperiences(prev => [e, ...prev])} onClose={() => setShowForm(false)} />}

      {experiences.length === 0 && !showForm ? (
        <div className="empty-state" style={{ padding: 60 }}>
          <Building2 size={32} color="var(--text-muted)" />
          <p>No experiences logged yet. Start logging your interviews!</p>
        </div>
      ) : (
        <div className="exp-list">
          {experiences.map(exp => {
            const questions = typeof exp.questions_asked === 'string' ? JSON.parse(exp.questions_asked) : (exp.questions_asked || []);
            return (
              <div key={exp.id} className="exp-card card">
                <div className="exp-card-header">
                  <div className="exp-company">
                    <Building2 size={16} color="var(--accent)" />
                    <span className="exp-company-name">{exp.company}</span>
                    {exp.role && <span className="exp-role">{exp.role}</span>}
                  </div>
                  <div className="exp-meta">
                    {exp.round && <span className="tag">{exp.round}</span>}
                    {exp.difficulty && <span className={`badge badge-${exp.difficulty.toLowerCase()}`}>{exp.difficulty}</span>}
                    {exp.outcome && <span className="exp-outcome" style={{ color: outcomeColor(exp.outcome) }}>{exp.outcome}</span>}
                    {exp.date && <span className="exp-date">{new Date(exp.date).toLocaleDateString()}</span>}
                  </div>
                  <button className="btn btn-ghost btn-icon" onClick={() => handleDelete(exp.id)}><Trash2 size={14} /></button>
                </div>
                {questions.length > 0 && (
                  <div className="exp-questions">
                    <span className="exp-qs-label">Questions Asked:</span>
                    <div className="exp-qs-list">
                      {questions.map((q, i) => <span key={i} className="tag">{q}</span>)}
                    </div>
                  </div>
                )}
                {exp.notes && <p className="exp-notes">{exp.notes}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InterviewExp;
