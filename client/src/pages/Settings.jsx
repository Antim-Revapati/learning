import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Settings.css';

const Settings = () => {
  const { user } = useAuth();
  const [telegramId, setTelegramId] = useState(user?.telegram_chat_id || '');
  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingTelegram, setSavingTelegram] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async () => {
    if (!name.trim()) return toast.error('Name cannot be empty');
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', { name });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update');
    } finally {
      setSavingProfile(false);
    }
  };

  const saveTelegram = async () => {
    setSavingTelegram(true);
    try {
      await api.put('/auth/telegram', { telegram_chat_id: telegramId });
      toast.success('Telegram ID saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSavingTelegram(false);
    }
  };

  const changePassword = async () => {
    if (!passwords.current || !passwords.newPass) return toast.error('All fields required');
    if (passwords.newPass !== passwords.confirm) return toast.error('New passwords do not match');
    if (passwords.newPass.length < 6) return toast.error('Password must be at least 6 characters');
    setSavingPassword(true);
    try {
      await api.put('/auth/password', { current_password: passwords.current, new_password: passwords.newPass });
      toast.success('Password changed!');
      setPasswords({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header"><h1>Settings</h1></div>

      {/* Profile */}
      <div className="settings-section card">
        <h2>Profile</h2>
        <div className="settings-row">
          <label>Display Name</label>
          <div className="settings-input-row">
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
            <button className="btn btn-primary btn-sm" onClick={saveProfile} disabled={savingProfile}>
              {savingProfile ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Save'}
            </button>
          </div>
        </div>
        <div className="settings-row">
          <label>Email</label>
          <input type="email" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
        </div>
        <div className="settings-row">
          <label>Member since</label>
          <input type="text" value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ''} disabled style={{ opacity: 0.6 }} />
        </div>
      </div>

      {/* Change Password */}
      <div className="settings-section card">
        <h2>Change Password</h2>
        <div className="settings-row">
          <label>Current Password</label>
          <input type="password" value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} placeholder="••••••••" />
        </div>
        <div className="settings-row">
          <label>New Password</label>
          <input type="password" value={passwords.newPass} onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))} placeholder="Min 6 characters" />
        </div>
        <div className="settings-row">
          <label>Confirm New Password</label>
          <div className="settings-input-row">
            <input type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} placeholder="Repeat new password" />
            <button className="btn btn-primary btn-sm" onClick={changePassword} disabled={savingPassword}>
              {savingPassword ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Update'}
            </button>
          </div>
        </div>
      </div>

      {/* Telegram */}
      <div className="settings-section card">
        <h2>Telegram Notifications</h2>
        <p className="settings-desc">
          Get revision summaries sent to Telegram. Message <strong>@userinfobot</strong> to get your Chat ID.
          Create a bot via <strong>@BotFather</strong> and add the token to server <code>.env</code>.
        </p>
        <div className="settings-row">
          <label>Telegram Chat ID</label>
          <div className="settings-input-row">
            <input type="text" placeholder="e.g. 123456789" value={telegramId} onChange={e => setTelegramId(e.target.value)} />
            <button className="btn btn-primary btn-sm" onClick={saveTelegram} disabled={savingTelegram}>
              {savingTelegram ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Save'}
            </button>
          </div>
        </div>
        <div className="settings-note">
          {telegramId ? '✅ Telegram connected' : '⚠️ Telegram not configured — revision summaries will show in-app only'}
        </div>
      </div>

      {/* About */}
      <div className="settings-section card">
        <h2>About</h2>
        <div className="about-grid">
          <div className="about-item"><span>Version</span><span>1.0.0</span></div>
          <div className="about-item"><span>Goal</span><span>Crack 50LPA jobs</span></div>
          <div className="about-item"><span>Problems</span><span>170+ DSA + 32 System Design</span></div>
          <div className="about-item"><span>Features</span><span>Spaced repetition, Pattern mode, Mock interviews, Behavioral prep</span></div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
