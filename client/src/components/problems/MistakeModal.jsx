import { useState } from 'react';
import api from '../../utils/api';
import { X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import './MistakeModal.css';

const MISTAKE_TYPES = [
  "Couldn't identify the pattern",
  "Knew pattern, got stuck on code",
  "Wrong time/space complexity approach",
  "Missed edge cases",
  "Had no idea where to start",
  "Understood but couldn't implement cleanly",
];

const MistakeModal = ({ problem, onClose, onSave }) => {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!selected) return toast.error('Please select what went wrong');
    setSaving(true);
    try {
      await api.post('/mistakes', {
        problem_id: problem.id,
        mistake_type: selected,
        custom_note: note || null,
      });
      toast.success('Logged', { id: 'mistake' });
      onSave?.();
      onClose();
    } catch {
      toast.error('Failed to log');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mistake-overlay" onClick={onClose}>
      <div className="mistake-modal" onClick={e => e.stopPropagation()}>
        <div className="mistake-header">
          <div className="mistake-title">
            <AlertCircle size={16} color="var(--yellow)" />
            <span>What stopped you?</span>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        <p className="mistake-problem-name">{problem.title}</p>

        <div className="mistake-options">
          {MISTAKE_TYPES.map(type => (
            <button
              key={type}
              className={`mistake-option ${selected === type ? 'active' : ''}`}
              onClick={() => setSelected(type)}
            >
              <div className="mistake-radio" />
              {type}
            </button>
          ))}
        </div>

        <textarea
          className="mistake-note"
          placeholder="Add your own note (optional)..."
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={3}
        />

        <div className="mistake-actions">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Skip</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MistakeModal;
