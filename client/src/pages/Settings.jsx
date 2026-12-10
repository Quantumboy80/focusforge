import { useState } from 'react';
import { Settings as SettingsIcon, LogOut, Volume2, Shield, User as UserIcon } from 'lucide-react';
import Switch from '../components/ui/Switch';
import DropdownSelect from '../components/ui/DropdownSelect';

function Settings({ user, onUserUpdate, onLogout, clearAllData }) {
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [notify, setNotify] = useState(user?.notifyEmail !== false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');

  // Account editing states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [password, setPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSave = () => {
    setSuccessMsg('System configuration settings saved.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setSuccessMsg('');

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/auth/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          email,
          avatarUrl,
          password: password || undefined
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          localStorage.setItem('authToken', data.token);
        }
        localStorage.setItem('focusforge_current_user', JSON.stringify(data.user));
        onUserUpdate(data.user);
        setSuccessMsg('Account profile details updated successfully!');
        setPassword('');
      } else {
        const err = await response.json();
        alert(err.message || 'Profile updates were rejected.');
      }
    } catch (err) {
      console.warn('Backend profile update failed, applying local updates fallback:', err.message);
      
      const updatedUser = {
        ...user,
        name,
        email,
        avatarUrl
      };
      if (password) {
        updatedUser.password = password;
      }
      
      // Update in local users list
      let localUsers;
      try {
        localUsers = JSON.parse(localStorage.getItem('focusforge_users') || '[]');
      } catch {
        localUsers = [];
      }
      const idx = localUsers.findIndex(u => u.id === user.id || u._id === user.id);
      if (idx !== -1) {
        localUsers[idx] = { ...localUsers[idx], ...updatedUser };
        localStorage.setItem('focusforge_users', JSON.stringify(localUsers));
      }
      
      localStorage.setItem('focusforge_current_user', JSON.stringify(updatedUser));
      onUserUpdate(updatedUser);
      setSuccessMsg('Account profile details updated locally!');
      setPassword('');
    } finally {
      setIsUpdating(false);
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all goals, tasks, study sessions, and recall prompts? This cannot be undone.')) {
      clearAllData();
      setSuccessMsg('Goals, tasks, sessions, and recall prompts reset to defaults.');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="page-shell page-settings space-y-7 animate-fadeIn max-w-3xl">
      {/* Header Banner */}
      <div className="border-b border-themeBorder pb-6">
        <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
          Settings
        </h2>
        <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
          Manage profile & configuration parameters
        </p>
      </div>

      {successMsg && (
        <div className="bg-themeAccent/5 border border-themeAccent/20 text-themeTextH p-4 text-xs font-bold uppercase tracking-wider font-mono">
          {successMsg}
        </div>
      )}

      {/* 1. Account Details Form */}
      <div className="bg-themeCard border border-themeBorder rounded-none p-6 space-y-6 shadow-sm">
        <h3 className="text-sm font-black text-themeTextH uppercase tracking-wider flex items-center gap-2 border-b border-themeBorder pb-3">
          <UserIcon className="w-4.5 h-4.5 text-themeAccent" />
          <span>Edit Account Profile</span>
        </h3>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
              />
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Profile Image URL</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.png"
              className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-mono"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Update Password (Leave blank to keep same)</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="w-full bg-themeAccent hover:bg-themeAccentHover disabled:bg-themeAccent/50 text-white font-bold py-3 text-xs uppercase tracking-widest transition-colors font-mono"
          >
            {isUpdating ? 'Saving Credentials...' : 'Update Account profile'}
          </button>
        </form>
      </div>

      {/* 2. System Settings Card */}
      <div className="bg-themeCard border border-themeBorder rounded-none p-6 space-y-6 shadow-sm">
        <div>
          <h3 className="text-sm font-black text-themeTextH uppercase tracking-wider flex items-center gap-2 border-b border-themeBorder pb-3">
            <SettingsIcon className="w-4.5 h-4.5 text-themeAccent" />
            <span>Study Timezone</span>
          </h3>
          <p className="text-[10px] text-themeText/50 font-bold uppercase mt-2">
            Evaluates consistency streak resets at local midnight
          </p>
          <DropdownSelect
            ariaLabel="Study timezone"
            value={timezone}
            onValueChange={setTimezone}
            className="mt-3"
            options={[
              { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
              { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
              { value: 'America/New_York', label: 'America/New_York (EST/EDT)' }
            ]}
          />
        </div>

        <div className="border-t border-themeBorder/60 pt-6 space-y-4">
          <h3 className="text-sm font-black text-themeTextH uppercase tracking-wider">
            Alert Customization
          </h3>

          <div className="settings-switch-row">
            <span id="notify-setting-label" className="text-xs font-bold text-themeText uppercase tracking-wider">Enable email digest reports</span>
            <Switch checked={notify} onCheckedChange={setNotify} aria-labelledby="notify-setting-label" />
          </div>

          <div className="settings-switch-row">
            <span id="sound-setting-label" className="flex items-center gap-1.5 text-xs font-bold text-themeText uppercase tracking-wider">
              <Volume2 className="w-4 h-4" /> Enable Pomodoro tick completion sounds
            </span>
            <Switch checked={soundAlerts} onCheckedChange={setSoundAlerts} aria-labelledby="sound-setting-label" />
          </div>
        </div>

        <div className="flex gap-4 border-t border-themeBorder/60 pt-6">
          <button
            onClick={handleSave}
            className="flex-1 bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-3 text-xs uppercase tracking-widest transition-colors"
          >
            Save Configuration
          </button>

          <button
            onClick={handleReset}
            className="flex-1 bg-themeBg hover:bg-themeCard border border-themeBorder hover:border-themeTextH text-themeText hover:text-themeTextH font-bold py-3 text-xs uppercase tracking-widest transition-all"
          >
            Reset All Stats
          </button>
        </div>

        <div className="border-t border-themeBorder/60 pt-6 flex justify-between items-center">
          <div className="flex items-center gap-1.5 text-[10px] text-themeText/40 font-bold uppercase tracking-wider font-mono">
            <Shield className="w-4.5 h-4.5" />
            <span>Secure connection</span>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 border border-themeBorder hover:border-themeTextH bg-themeBg hover:bg-themeTextH text-themeText hover:text-themeBg font-bold px-4 py-2 text-xs uppercase tracking-widest transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
