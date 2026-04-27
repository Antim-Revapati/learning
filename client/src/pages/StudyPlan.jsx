import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Target, Calendar, Zap, TrendingUp, ArrowRight, Brain } from 'lucide-react';
import toast from 'react-hot-toast';
import './StudyPlan.css';

const StudyPlan = () => {
  const [recommendations, setRecommendations] = useState(null);
  const [plan, setPlan] = useState(null);
  const [form, setForm] = useState({ target_company: '', interview_date: '', daily_target: 3 });
  const [generating, setGenerating] = useState(false);
  const [companies] = useState(['Google', 'Amazon', 'Microsoft', 'Meta', 'Apple', 'Netflix', 'Uber', 'Adobe', 'Flipkart', 'Goldman Sachs']);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/recommendations').then(res => setRecommendations(res.data)).catch(() => {});
  }, []);

  const generatePlan = async () => {
    if (!form.interview_date) return toast.error('Please set your interview date');
    setGenerating(true);
    try {
      const res = await api.post('/study-plan/generate', form);
      setPlan(res.data);
      toast.success('Study plan generated!');
    } catch {
      toast.error('Failed to generate plan');
    } finally {
      setGenerating(false);
    }
  };

  const diffColor = (d) => d === 'Easy' ? 'var(--green)' : d === 'Medium' ? 'var(--yellow)' : 'var(--red)';

  return (
    <div className="study-plan-page">
      <div className="page-header">
        <div>
          <h1>Study Plan & Recommendations</h1>
          <p className="page-subtitle">Personalized path to your target company</p>
        </div>
      </div>

      {/* Smart Recommendations */}
      {recommendations && (
        <div className="recommendations-section">
          <h2><Brain size={16} /> Smart Recommendations</h2>

          {recommendations.due_for_review?.length > 0 && (
            <div className="rec-card card">
              <div className="rec-card-header">
                <Zap size={16} color="var(--yellow)" />
                <h3>Due for Review ({recommendations.due_for_review.length})</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('/flashcards')}>
                  Review Now <ArrowRight size={13} />
                </button>
              </div>
              <div className="rec-problems">
                {recommendations.due_for_review.slice(0, 3).map(p => (
                  <div key={p.id} className="rec-problem" onClick={() => navigate(`/problem/${p.slug}`)}>
                    <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
                    <span>{p.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recommendations.weak_areas?.length > 0 && (
            <div className="rec-card card">
              <div className="rec-card-header">
                <Target size={16} color="var(--red)" />
                <h3>Weak Areas — Practice These</h3>
              </div>
              {recommendations.weak_topics?.length > 0 && (
                <p className="rec-note">Based on your mistakes: you struggle most with <strong>{recommendations.weak_topics.map(t => t.name).join(', ')}</strong></p>
              )}
              <div className="rec-problems">
                {recommendations.weak_areas.map(p => (
                  <div key={p.id} className="rec-problem" onClick={() => navigate(`/problem/${p.slug}`)}>
                    <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
                    <span>{p.title}</span>
                    <span className="rec-topic">{p.topic_name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recommendations.next_in_roadmap?.length > 0 && (
            <div className="rec-card card">
              <div className="rec-card-header">
                <TrendingUp size={16} color="var(--green)" />
                <h3>Next in Roadmap</h3>
              </div>
              <div className="rec-problems">
                {recommendations.next_in_roadmap.map(p => (
                  <div key={p.id} className="rec-problem" onClick={() => navigate(`/problem/${p.slug}`)}>
                    <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
                    <span>{p.title}</span>
                    <span className="rec-topic">{p.topic_name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Generate Plan */}
      <div className="card generate-plan">
        <div className="generate-plan-header">
          <Calendar size={18} color="var(--accent)" />
          <h2>Generate Personalized Study Plan</h2>
        </div>

        <div className="plan-form">
          <div className="form-group">
            <label>Target Company (optional)</label>
            <select value={form.target_company} onChange={e => setForm(f => ({ ...f, target_company: e.target.value }))}>
              <option value="">Any company</option>
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Interview Date *</label>
            <input type="date" value={form.interview_date} min={new Date().toISOString().split('T')[0]}
              onChange={e => setForm(f => ({ ...f, interview_date: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Problems per Day</label>
            <select value={form.daily_target} onChange={e => setForm(f => ({ ...f, daily_target: parseInt(e.target.value) }))}>
              <option value={1}>1 problem/day (easy pace)</option>
              <option value={2}>2 problems/day</option>
              <option value={3}>3 problems/day (recommended)</option>
              <option value={5}>5 problems/day (intense)</option>
            </select>
          </div>
        </div>

        <button className="btn btn-primary" onClick={generatePlan} disabled={generating}>
          {generating ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Calendar size={16} /> Generate Plan</>}
        </button>
      </div>

      {/* Plan Output */}
      {plan && (
        <div className="card plan-output">
          <div className="plan-summary">
            <div className="plan-stat">
              <span className="plan-stat-val">{plan.days_left}</span>
              <span className="plan-stat-label">Days Left</span>
            </div>
            <div className="plan-stat">
              <span className="plan-stat-val">{plan.total_problems}</span>
              <span className="plan-stat-label">Problems to Solve</span>
            </div>
            <div className="plan-stat">
              <span className="plan-stat-val">{plan.daily_target}</span>
              <span className="plan-stat-label">Per Day</span>
            </div>
            <div className="plan-stat">
              <span className="plan-stat-val">{plan.target_company || 'Any'}</span>
              <span className="plan-stat-label">Target Company</span>
            </div>
          </div>

          <h3>Your First 7 Days</h3>
          <div className="plan-days">
            {(plan.plan || []).map(day => (
              <div key={day.day} className="plan-day">
                <div className="plan-day-header">
                  <span className="plan-day-num">Day {day.day}</span>
                  <span className="plan-day-date">{day.date}</span>
                </div>
                <div className="plan-day-problems">
                  {day.problems.map(p => (
                    <div key={p.id} className="plan-problem" onClick={() => navigate(`/problem/${p.slug}`)}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: diffColor(p.difficulty), flexShrink: 0, display: 'inline-block' }} />
                      <span>{p.title}</span>
                      <span className="plan-topic">{p.topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyPlan;
