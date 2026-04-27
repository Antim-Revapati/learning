import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Plus, Trash2, FileText, Image, Mic, Video, X, Edit2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import './NotesPanel.css';

const typeIcons = { text: FileText, image: Image, audio: Mic, video: Video };

const NOTE_COLORS = [
  { label: 'Default', value: '#2a2a2a', text: '#e8e8e8' },
  { label: 'Red', value: '#3d1a1a', text: '#ef4743' },
  { label: 'Yellow', value: '#3d3200', text: '#ffc01e' },
  { label: 'Green', value: '#0d2e1f', text: '#00b8a3' },
  { label: 'Blue', value: '#0d1f3d', text: '#4f8ef7' },
  { label: 'Purple', value: '#2a1a3d', text: '#a78bfa' },
  { label: 'Orange', value: '#3d2200', text: '#fb923c' },
];

const ColorPicker = ({ selected, onChange }) => (
  <div className="note-color-picker">
    {NOTE_COLORS.map(c => (
      <button
        key={c.value}
        type="button"
        className={`color-dot ${selected === c.value ? 'active' : ''}`}
        style={{ background: c.text, boxShadow: selected === c.value ? `0 0 0 2px ${c.text}` : 'none' }}
        title={c.label}
        onClick={() => onChange(c.value)}
      />
    ))}
  </div>
);

const NoteItem = ({ note, onDelete, onUpdate }) => {
  const Icon = typeIcons[note.type] || FileText;
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title || '');
  const [editContent, setEditContent] = useState(note.content || '');
  const [editColor, setEditColor] = useState(note.color || '#2a2a2a');
  const [saving, setSaving] = useState(false);

  const colorConfig = NOTE_COLORS.find(c => c.value === (note.color || '#2a2a2a')) || NOTE_COLORS[0];

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/notes/${note.id}`, {
        content: editContent,
        title: editTitle,
        color: editColor,
      });
      onUpdate(res.data);
      setEditing(false);
      toast.success('Note updated');
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="note-item" style={{ borderColor: colorConfig.text, background: note.color || '#2a2a2a' }}>
      <div className="note-header">
        <div className="note-type" style={{ color: colorConfig.text }}>
          <Icon size={13} />
          <span>{note.type}</span>
        </div>
        {note.title && !editing && (
          <span className="note-title-display" style={{ color: colorConfig.text }}>{note.title}</span>
        )}
        <span className="note-date">{new Date(note.created_at).toLocaleDateString()}</span>
        <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
          {(note.type === 'text' || note.title) && (
            editing ? (
              <>
                <button className="btn btn-ghost btn-icon" onClick={save} disabled={saving}><Check size={13} /></button>
                <button className="btn btn-ghost btn-icon" onClick={() => setEditing(false)}><X size={13} /></button>
              </>
            ) : (
              <button className="btn btn-ghost btn-icon" onClick={() => setEditing(true)}><Edit2 size={13} /></button>
            )
          )}
          <button className="btn btn-ghost btn-icon note-delete" onClick={() => onDelete(note.id)}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {editing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
          <input
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            placeholder="Note title..."
            style={{ fontSize: 13, fontWeight: 600 }}
          />
          {note.type === 'text' && (
            <textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              rows={4}
              style={{ width: '100%', resize: 'vertical', fontSize: 13 }}
            />
          )}
          <ColorPicker selected={editColor} onChange={setEditColor} />
        </div>
      ) : (
        <>
          {note.type === 'text' && <p className="note-content" style={{ color: colorConfig.text }}>{note.content}</p>}
          {note.type === 'image' && note.media_url && <img src={note.media_url} alt="Note" className="note-media" />}
          {note.type === 'audio' && note.media_url && <audio controls src={note.media_url} className="note-audio" />}
          {note.type === 'video' && note.media_url && <video controls src={note.media_url} className="note-video" />}
        </>
      )}
    </div>
  );
};

const AddNoteForm = ({ problemSlug, onAdd, onClose }) => {
  const [type, setType] = useState('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('#2a2a2a');
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (type === 'text' && !content.trim()) return toast.error('Note content required');
    if (type !== 'text' && !mediaFile) return toast.error('Please select a file');
    setLoading(true);
    try {
      let media_url = null;
      if (type !== 'text' && mediaFile) {
        media_url = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(mediaFile);
        });
      }
      const res = await api.post(`/problems/${problemSlug}/notes`, {
        type,
        title,
        color,
        content: type === 'text' ? content : null,
        media_url,
      });
      onAdd(res.data);
      toast.success('Note added');
      onClose();
    } catch {
      toast.error('Failed to add note');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-note-form">
      <div className="add-note-header">
        <span>Add Note</span>
        <button onClick={onClose}><X size={14} /></button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="note-type-tabs">
          {['text', 'image', 'audio', 'video'].map(t => {
            const Icon = typeIcons[t];
            return (
              <button key={t} type="button" className={`note-type-tab ${type === t ? 'active' : ''}`}
                onClick={() => { setType(t); setMediaFile(null); setMediaPreview(null); }}>
                <Icon size={14} /> {t}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          placeholder="Note title (optional)"
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ width: '100%', marginTop: 10, fontWeight: 600 }}
        />

        {type === 'text' ? (
          <textarea placeholder="Write your note here..." value={content} onChange={e => setContent(e.target.value)}
            rows={5} style={{ width: '100%', resize: 'vertical', marginTop: 8 }} />
        ) : (
          <div style={{ marginTop: 8 }}>
            <input type="file"
              accept={type === 'image' ? 'image/*' : type === 'audio' ? 'audio/*' : 'video/*'}
              onChange={handleFileChange}
              style={{ width: '100%', color: 'var(--text-secondary)' }} />
            {mediaPreview && type === 'image' && <img src={mediaPreview} alt="Preview" style={{ maxWidth: '100%', marginTop: 8, borderRadius: 6 }} />}
            {mediaPreview && type === 'audio' && <audio controls src={mediaPreview} style={{ width: '100%', marginTop: 8 }} />}
            {mediaPreview && type === 'video' && <video controls src={mediaPreview} style={{ maxWidth: '100%', marginTop: 8, borderRadius: 6 }} />}
          </div>
        )}

        <div style={{ marginTop: 10 }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Color tag</p>
          <ColorPicker selected={color} onChange={setColor} />
        </div>

        <div className="note-form-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Save Note'}
          </button>
        </div>
      </form>
    </div>
  );
};

const NotesPanel = ({ problemSlug }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterColor, setFilterColor] = useState(null);

  useEffect(() => {
    api.get(`/problems/${problemSlug}/notes`).then(res => setNotes(res.data)).finally(() => setLoading(false));
  }, [problemSlug]);

  const handleAdd = (note) => setNotes(prev => [note, ...prev]);
  const handleUpdate = (updated) => setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
  const handleDelete = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      setNotes(prev => prev.filter(n => n.id !== id));
      toast.success('Note deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = filterColor ? notes.filter(n => (n.color || '#2a2a2a') === filterColor) : notes;

  if (loading) return <div className="loading" style={{ height: 100 }}><div className="spinner" /></div>;

  return (
    <div className="notes-panel">
      <div className="notes-panel-header">
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}>
          <Plus size={14} /> Add Note
        </button>
        <div className="notes-filter">
          <button
            className={`color-dot ${!filterColor ? 'active' : ''}`}
            style={{ background: 'var(--text-muted)', boxShadow: !filterColor ? '0 0 0 2px var(--text-muted)' : 'none' }}
            onClick={() => setFilterColor(null)}
            title="All"
          />
          {NOTE_COLORS.slice(1).map(c => (
            <button
              key={c.value}
              className={`color-dot ${filterColor === c.value ? 'active' : ''}`}
              style={{ background: c.text, boxShadow: filterColor === c.value ? `0 0 0 2px ${c.text}` : 'none' }}
              onClick={() => setFilterColor(filterColor === c.value ? null : c.value)}
              title={c.label}
            />
          ))}
        </div>
      </div>

      {showForm && <AddNoteForm problemSlug={problemSlug} onAdd={handleAdd} onClose={() => setShowForm(false)} />}

      {filtered.length === 0 && !showForm ? (
        <div className="empty-state" style={{ padding: '30px 0' }}>
          <p>{filterColor ? 'No notes with this color.' : 'No notes yet.'}</p>
        </div>
      ) : (
        <div className="notes-list">
          {filtered.map(note => <NoteItem key={note.id} note={note} onDelete={handleDelete} onUpdate={handleUpdate} />)}
        </div>
      )}
    </div>
  );
};

export default NotesPanel;
