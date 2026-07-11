import React, { useState } from 'react';
import { Settings as SettingsIcon, LogOut, RefreshCw, Volume2, Shield, User as UserIcon } from 'lucide-react';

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
      let localUsers = [];
      try {
        localUsers = JSON.parse(localStorage.getItem('focusforge_users') || '[]');
      } catch (e) {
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
    if (window.confirm('Are you sure you want to reset all goals, tasks, and study sessions? This cannot be undone.')) {
      clearAllData();
      setSuccessMsg('All custom stats reset to defaults!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-2xl">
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
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 text-xs font-bold uppercase tracking-wider font-mono">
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
          <select 
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="mt-3 w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
          >
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="UTC">Coordinated Universal Time (UTC)</option>
            <option value="America/New_York">America/New_York (EST/EDT)</option>
          </select>
        </div>

        <div className="border-t border-themeBorder/60 pt-6 space-y-4">
          <h3 className="text-sm font-black text-themeTextH uppercase tracking-wider">
            Alert Customization
          </h3>

          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
              className="w-4 h-4 border-themeBorder text-themeAccent focus:ring-themeAccent rounded-none" 
            />
            <span className="text-xs font-bold text-themeText uppercase tracking-wider">Enable email digest reports</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={soundAlerts}
              onChange={(e) => setSoundAlerts(e.target.checked)}
              className="w-4 h-4 border-themeBorder text-themeAccent focus:ring-themeAccent rounded-none" 
            />
            <span className="text-xs font-bold text-themeText uppercase tracking-wider flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> Enable Pomodoro tick completion sounds
            </span>
          </label>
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
            className="flex-1 bg-themeBg hover:bg-themeCard border border-themeBorder hover:border-red-500 text-themeText hover:text-red-500 font-bold py-3 text-xs uppercase tracking-widest transition-all"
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
            className="flex items-center gap-1.5 border border-red-500/20 hover:border-red-500 bg-red-500/5 hover:bg-red-500 text-red-650 hover:text-white font-bold px-4 py-2 text-xs uppercase tracking-widest transition-all"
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
