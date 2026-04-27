import { useEffect, useState } from 'react';
import api from '../utils/api';
import { MessageSquare, ChevronDown, ChevronUp, Save, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import './Behavioral.css';

const STARForm = ({ question, answer, onSave, onClose }) => {
  const [form, setForm] = useState({
    situation: answer?.situation || '',
    task: answer?.task || '',
    action: answer?.action || '',
    result: answer?.result || '',
    notes: answer?.notes || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post(`/behavioral/questions/${question.id}/answer`, form);
      onSave();
      toast.success('Answer saved', { id: 'bq-save' });
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="star-form">
      <div className="star-header">
        <h3>STAR Method — {question.question}</h3>
        <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={16} /></button>
      </div>

      <div className="star-fields">
        {[
          { key: 'situation', label: 'S — Situation', placeholder: 'Set the context. Where were you? What was the project/team/company?' },
          { key: 'task', label: 'T — Task', placeholder: 'What was your responsibility? What problem needed solving?' },
          { key: 'action', label: 'A — Action', placeholder: 'What did YOU specifically do? Use "I" not "we". Be concrete and detailed.' },
          { key: 'result', label: 'R — Result', placeholder: 'What was the outcome? Quantify if possible. What did you learn?' },
          { key: 'notes', label: 'Notes / Tips to remember', placeholder: 'Keywords, alternative versions of this story, things not to forget...' },
        ].map(({ key, label, placeholder }) => (
          <div key={key} className="star-field">
            <label>{label}</label>
            <textarea
              value={form[key]}
              onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
              placeholder={placeholder}
              rows={key === 'notes' ? 2 : 4}
            />
          </div>
        ))}
      </div>

      <div className="star-actions">
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
          {saving ? <span className="spinner" style={{ width: 13, height: 13 }} /> : <><Save size={13} /> Save Answer</>}
        </button>
      </div>
    </div>
  );
};

const QuestionRow = ({ question, onRefresh }) => {
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const companies = typeof question.companies === 'string' ? JSON.parse(question.companies) : (question.companies || []);

  return (
    <div className={`bq-row ${question.answered ? 'answered' : ''}`}>
      <div className="bq-row-header" onClick={() => setOpen(o => !o)}>
        <div className="bq-status">
          {question.answered
            ? <Check size={15} color="var(--green)" />
            : <MessageSquare size={15} color="var(--text-muted)" />}
        </div>
        <span className="bq-question">{question.question}</span>
        <div className="bq-meta">
          {companies.slice(0, 3).map(c => <span key={c} className="tag tag-company">{c}</span>)}
        </div>
        {open ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
      </div>

      {open && (
        <div className="bq-expanded">
          {question.answered && !showForm ? (
            <div className="star-preview">
              {[
                { key: 'situation', label: 'Situation' },
                { key: 'task', label: 'Task' },
                { key: 'action', label: 'Action' },
                { key: 'result', label: 'Result' },
              ].map(({ key, label }) => question[key] && (
                <div key={key} className="star-preview-item">
                  <span className="star-label">{label}</span>
                  <p>{question[key]}</p>
                </div>
              ))}
              {question.notes && (
                <div className="star-preview-item">
                  <span className="star-label">Notes</span>
                  <p>{question.notes}</p>
                </div>
              )}
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={() => setShowForm(true)}>
                Edit Answer
              </button>
            </div>
          ) : showForm ? (
            <STARForm
              question={question}
              answer={question}
              onSave={() => { setShowForm(false); onRefresh(); }}
              onClose={() => setShowForm(false)}
            />
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
              Write STAR Answer
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const Behavioral = () => {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedCompany) params.set('company', selectedCompany);
    setLoading(true);
    try {
      const [qRes, catRes] = await Promise.all([
        api.get(`/behavioral/questions?${params}`),
        api.get('/behavioral/categories'),
      ]);
      setQuestions(qRes.data);
      setCategories(catRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [selectedCategory, selectedCompany]);

  const answered = questions.filter(q => q.answered).length;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const grouped = questions.reduce((acc, q) => {
    if (!acc[q.category]) acc[q.category] = [];
    acc[q.category].push(q);
    return acc;
  }, {});

  return (
    <div className="behavioral-page">
      <div className="page-header">
        <div>
          <h1>Behavioral Questions</h1>
          <p className="page-subtitle">STAR method answers for FAANG interviews</p>
        </div>
        <div className="bq-stats">
          <span className="stat-badge">{answered}/{questions.length} answered</span>
        </div>
      </div>

      <div className="card bq-tip">
        <h3>💡 STAR Method</h3>
        <p><strong>S</strong>ituation → <strong>T</strong>ask → <strong>A</strong>ction → <strong>R</strong>esult. Every behavioral answer should follow this. Keep it 2-3 minutes. Prepare 5-6 strong stories that can answer most questions.</p>
      </div>

      <div className="bq-filters">
        <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={selectedCompany} onChange={e => setSelectedCompany(e.target.value)}>
          <option value="">All Companies</option>
          {['Amazon', 'Google', 'Meta', 'Microsoft', 'Netflix', 'Uber'].map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="bq-list">
        {Object.entries(grouped).map(([category, qs]) => (
          <div key={category} className="bq-category">
            <h2 className="bq-category-title">{category}</h2>
            {qs.map(q => (
              <QuestionRow key={q.id} question={q} onRefresh={load} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Behavioral;
