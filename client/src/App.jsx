import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import Session from './pages/Session';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Home from './pages/Home';
import Neko from './components/Neko';
import Notebook from './pages/Notebook';
import { io } from 'socket.io-client';
import { 
  Sun, 
  Moon, 
  Flame, 
  Snowflake, 
  LayoutDashboard, 
  Target, 
  Hourglass, 
  BarChart3, 
  Settings as SettingsIcon,
  Sparkles,
  BookOpen
} from 'lucide-react';

const defaultGoals = [
  { id: 'g1', title: 'Master DSA Recursion', category: 'dsa', dailyMinutes: 60, isActive: true },
  { id: 'g2', title: 'System Design Scaling', category: 'dev', dailyMinutes: 30, isActive: true },
  { id: 'g3', title: 'GSoC Contributions', category: 'custom', dailyMinutes: 45, isActive: true }
];

const defaultTasks = [
  { id: 't1', title: 'Implement DFS/BFS Tree Traversal', topic: 'dsa', mins: 45, done: false },
  { id: 't2', title: 'Review System Design Rate Limiting', topic: 'dev', mins: 30, done: true },
  { id: 't3', title: 'Contribute doc improvements to GSoC repo', topic: 'custom', mins: 45, done: false }
];

const defaultSessions = [
  { id: 's1', title: 'Review System Design Rate Limiting', topic: 'dev', durationMins: 30, timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: 's2', title: 'Solved 3 LeetCode Graph Problems', topic: 'dsa', durationMins: 60, timestamp: new Date(Date.now() - 172800000).toISOString() },
  { id: 's3', title: 'Setup GSoC git hooks', topic: 'custom', durationMins: 45, timestamp: new Date(Date.now() - 259200000).toISOString() }
];

function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [activeUsersCount, setActiveUsersCount] = useState(1);

  useEffect(() => {
    if (!user) return;

    const socketInstance = io('/', {
      auth: {
        userId: user.id || user._id
      }
    });

    socketInstance.on('connect', () => {
      console.log('🔌 Connected to presence channel');
    });

    socketInstance.on('presence:activeCount', (count) => {
      setActiveUsersCount(count);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const fetchUserProfile = async (token) => {
    if (token && token.startsWith('local-token-')) {
      const savedUser = localStorage.getItem('focusforge_current_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          return;
        } catch (e) {
          // ignore
        }
      }
    }

    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        localStorage.removeItem('authToken');
        localStorage.removeItem('focusforge_current_user');
        setUser(null);
      }
    } catch (err) {
      console.warn('Backend profile fetch failed, attempting local session load:', err.message);
      const savedUser = localStorage.getItem('focusforge_current_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('focusforge_current_user');
          setUser(null);
        }
      } else {
        localStorage.removeItem('authToken');
        setUser(null);
      }
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      localStorage.setItem('authToken', token);
      window.history.replaceState({}, document.title, window.location.pathname);
      fetchUserProfile(token);
    } else {
      const savedToken = localStorage.getItem('authToken');
      if (savedToken) {
        fetchUserProfile(savedToken);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  // Unified Functional States
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('goals');
    return saved ? JSON.parse(saved) : defaultGoals;
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : defaultTasks;
  });

  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('sessions');
    return saved ? JSON.parse(saved) : defaultSessions;
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('streak');
    return saved ? Number(saved) : 5;
  });

  const [freezes, setFreezes] = useState(() => {
    const saved = localStorage.getItem('freezes');
    return saved ? Number(saved) : 2;
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('freezes', freezes.toString());
  }, [freezes]);

  // Handle Theme Classes
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // State update handlers
  const toggleTask = (taskId, doneState) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, done: doneState } : t));
  };

  const addTask = (title, topic, mins) => {
    const newTask = {
      id: 't-' + Date.now(),
      title,
      topic,
      mins: Number(mins),
      done: false
    };
    setTasks(prev => [...prev, newTask]);
  };

  const addGoal = (title, category, dailyMinutes) => {
    const newGoal = {
      id: 'g-' + Date.now(),
      title,
      category,
      dailyMinutes: Number(dailyMinutes),
      isActive: true
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const deleteGoal = (goalId) => {
    setGoals(prev => prev.filter(g => g.id !== goalId));
  };

  const addStudySession = (title, topic, durationMins) => {
    const newSession = {
      id: 's-' + Date.now(),
      title,
      topic,
      durationMins: Number(durationMins),
      timestamp: new Date().toISOString()
    };
    setSessions(prev => [newSession, ...prev]);
    
    // Increment streak on new session log
    setStreak(prev => prev + 1);

    // If there is an active matching incomplete task, mark it complete
    setTasks(prev => prev.map(t => {
      if (!t.done && t.title.toLowerCase() === title.toLowerCase()) {
        return { ...t, done: true };
      }
      return t;
    }));
  };

  const clearAllData = () => {
    setGoals(defaultGoals);
    setTasks(defaultTasks);
    setSessions(defaultSessions);
    setStreak(5);
    setFreezes(2);
    localStorage.clear();
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  if (!user) {
    return <Home onLogin={(userData) => setUser(userData)} />;
  }

  const renderPage = () => {
    const props = {
      goals,
      tasks,
      sessions,
      streak,
      freezes,
      toggleTask,
      addTask,
      addGoal,
      deleteGoal,
      addStudySession,
      setStreak,
      setFreezes
    };

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard key="dashboard" {...props} />;
      case 'goals':
        return <Goals key="goals" {...props} />;
      case 'session':
        return <Session key="session" {...props} />;
      case 'notebook':
        return <Notebook key="notebook" {...props} />;
      case 'progress':
        return <Progress key="progress" {...props} />;
      case 'settings':
        return <Settings key="settings" user={user} onUserUpdate={(updatedUser) => setUser(updatedUser)} onLogout={handleLogout} clearAllData={clearAllData} {...props} />;
      default:
        return <Dashboard key="dashboard" {...props} />;
    }
  };

  return (
    <div className="min-h-screen bg-themeBg text-themeText flex flex-col font-sans relative tech-grid transition-all duration-300">
      
      {/* Outer border container wrapping the application (ChainGPT Labs look) */}
      <div className="flex-1 flex flex-col border-x border-themeBorder max-w-7xl w-full mx-auto bg-themeBg/90 shadow-2xl relative z-10">
        
        {/* Navigation Header */}
        <header className="border-b border-themeBorder bg-themeCard/90 backdrop-blur sticky top-0 z-40 transition-all">
          <div className="px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-black bg-gradient-to-r from-themeAccent to-amber-500 bg-clip-text text-transparent tracking-tighter uppercase select-none">
                FocusForge
              </span>
              <div className="hidden xl:block h-6 w-[1px] bg-themeBorder" />
              <span className="hidden xl:inline text-[10px] font-mono tracking-widest text-themeText/60 uppercase">
                Consistency Engine
              </span>
              <div className="hidden md:block h-6 w-[1px] bg-themeBorder" />
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-500 font-bold uppercase select-none whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Active: {activeUsersCount}</span>
              </div>
            </div>

            {/* Navigation tabs */}
            <nav className="hidden lg:flex space-x-0 border border-themeBorder p-0 bg-themeBg">
              {[
                { id: 'dashboard', icon: LayoutDashboard },
                { id: 'goals', icon: Target },
                { id: 'session', icon: Hourglass },
                { id: 'notebook', icon: BookOpen },
                { id: 'progress', icon: BarChart3 },
                { id: 'settings', icon: SettingsIcon }
              ].map((tab) => {
                const isActive = currentPage === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setCurrentPage(tab.id)}
                    className={`relative px-3.5 xl:px-5 py-3 text-[10px] xl:text-xs font-bold uppercase tracking-wider xl:tracking-widest transition-all duration-300 flex items-center gap-1.5 xl:gap-2 border-r border-themeBorder last:border-r-0 ${
                      isActive 
                        ? 'bg-themeAccent text-white' 
                        : 'text-themeText hover:text-themeTextH hover:bg-themeCard/80'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{tab.id}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-4">
              {/* Light/Dark Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-none border border-themeBorder hover:border-themeAccent text-themeText hover:text-themeTextH transition-all"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Profile Details */}
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-themeTextH uppercase tracking-wider">{user.name}</p>
                  <div className="flex items-center gap-1 text-[9px] text-themeAccent font-mono justify-end font-bold uppercase">
                    <Flame className="w-3 h-3 fill-current" />
                    <span>Streak: {streak}d</span>
                  </div>
                </div>
                <img
                  src={user.avatarUrl}
                  alt="Avatar"
                  className="w-10 h-10 border border-themeBorder object-cover"
                />
              </div>
            </div>
          </div>

          {/* Mobile Navigation Bar */}
          <div className="lg:hidden flex border-t border-themeBorder bg-themeCard">
            {[
              { id: 'dashboard', icon: LayoutDashboard },
              { id: 'goals', icon: Target },
              { id: 'session', icon: Hourglass },
              { id: 'notebook', icon: BookOpen },
              { id: 'progress', icon: BarChart3 },
              { id: 'settings', icon: SettingsIcon }
            ].map((tab) => {
              const isActive = currentPage === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentPage(tab.id)}
                  className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 transition-all border-r border-themeBorder last:border-r-0 ${
                    isActive ? 'bg-themeAccent text-white' : 'text-themeText'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-6 py-8 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-themeBorder bg-themeCard py-6 text-center text-[10px] text-themeText/50 font-bold uppercase tracking-widest font-mono">
          <p>&copy; {new Date().getFullYear()} FocusForge &bull; Elevate your study discipline.</p>
        </footer>

        {/* Neko Cursor Follower */}
        <Neko />
      </div>
    </div>
  );
}

export default App;
