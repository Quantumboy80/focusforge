import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import Session from './pages/Session';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Home from './pages/Home';
import Notebook from './pages/Notebook';
import ThemeToggleButton from './components/ui/ThemeToggleButton';
import { io } from 'socket.io-client';
import {
  Flame,
  Snowflake,
  LayoutDashboard,
  Target,
  Hourglass,
  BarChart3,
  Settings as SettingsIcon,
  BookOpen,
  Sparkles,
  ChevronRight,
  CircleHelp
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

const recallStorageKey = 'focusforge:recall-loop:v1';
const recallIntervals = { missed: 1, partial: 3, solid: 7 };

const isValidRecallCard = (card) => card
  && typeof card.id === 'string'
  && typeof card.prompt === 'string'
  && typeof card.createdAt === 'string'
  && Number.isFinite(Date.parse(card.createdAt))
  && typeof card.dueAt === 'string'
  && Number.isFinite(Date.parse(card.dueAt));

const loadRecallCards = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(recallStorageKey) || 'null');
    if (stored?.version !== 1 || !Array.isArray(stored.cards)) return [];
    return stored.cards.filter(isValidRecallCard);
  } catch {
    return [];
  }
};

const pages = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'session', label: 'Focus session', icon: Hourglass },
  { id: 'notebook', label: 'Notebook', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon }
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

  // Unified functional states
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

  const [recallCards, setRecallCards] = useState(loadRecallCards);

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
    localStorage.setItem(recallStorageKey, JSON.stringify({ version: 1, cards: recallCards }));
  }, [recallCards]);

  useEffect(() => {
    localStorage.setItem('streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('freezes', freezes.toString());
  }, [freezes]);

  // Handle theme classes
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

  const addRecallCard = ({ prompt, taskId = null, taskTitle = null, topic = 'custom' }) => {
    const now = new Date();
    const newCard = {
      id: `r-${globalThis.crypto.randomUUID()}`,
      prompt: prompt.trim(),
      taskId,
      taskTitle,
      topic,
      createdAt: now.toISOString(),
      dueAt: now.toISOString(),
      intervalDays: 0,
      reviewCount: 0,
      lastRating: null,
      status: 'due'
    };

    if (!newCard.prompt) return;
    setRecallCards((previous) => [newCard, ...previous]);
  };

  const reviewRecallCard = (cardId, rating) => {
    const intervalDays = recallIntervals[rating];
    if (!intervalDays) return;

    const dueAt = new Date();
    dueAt.setHours(0, 0, 0, 0);
    dueAt.setDate(dueAt.getDate() + intervalDays);

    setRecallCards((previous) => previous.map((card) => card.id === cardId
      ? {
        ...card,
        dueAt: dueAt.toISOString(),
        intervalDays,
        reviewCount: (Number(card.reviewCount) || 0) + 1,
        lastRating: rating,
        status: 'scheduled'
      }
      : card));
  };

  const clearAllData = () => {
    setGoals(defaultGoals);
    setTasks(defaultTasks);
    setSessions(defaultSessions);
    setRecallCards([]);
    setStreak(5);
    setFreezes(2);
    localStorage.clear();
  };

  const toggleTheme = (requestedTheme) => {
    const nextTheme = requestedTheme || (theme === 'light' ? 'dark' : 'light');
    setTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    localStorage.setItem('theme', nextTheme);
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
      recallCards,
      addRecallCard,
      reviewRecallCard,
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

  const activePage = pages.find(page => page.id === currentPage) || pages[0];
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <div className="app-shell min-h-screen bg-themeBg text-themeText">
      <div className="app-frame mx-auto min-h-screen lg:grid lg:grid-cols-[252px_minmax(0,1fr)]">
        <aside className="app-sidebar hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:flex-col">
          <div className="px-6 pt-7 pb-8">
            <div className="flex items-center gap-3">
              <div className="brand-mark flex h-10 w-10 items-center justify-center rounded-2xl">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-lg font-extrabold tracking-tight text-themeTextH">FocusForge</p>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-themeText/50 uppercase">Make room for focus</p>
              </div>
            </div>
          </div>

          <div className="px-4 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-themeText/40">Workspace</div>
          <nav className="space-y-1 px-3" aria-label="Primary navigation">
            {pages.map(({ id, label, icon: Icon }) => {
              const isActive = currentPage === id;
              return (
                <button
                  key={id}
                  onClick={() => setCurrentPage(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`app-nav-item group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-all ${isActive ? 'is-active' : ''}`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="h-4 w-4 opacity-60" />}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto px-4 pb-5">
            <div className="streak-panel rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-themeAccent/10 text-themeAccent">
                  <Flame className="h-[18px] w-[18px] fill-current" />
                </div>
                <span className="rounded-full border border-themeBorder px-2.5 py-1 text-[10px] font-semibold text-themeText/60">{freezes} freezes</span>
              </div>
              <p className="mt-3 text-xs font-semibold text-themeText/60">Your current streak</p>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-bold tracking-tight text-themeTextH">{streak}</span>
                <span className="text-xs text-themeText/50">days in a row</span>
              </div>
              <div className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-themeText/45">
                <Snowflake className="h-3.5 w-3.5 text-themeText" />
                Keep a little momentum for tomorrow.
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl px-2 py-2">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="h-9 w-9 rounded-full border border-themeBorder object-cover" />
              ) : (
                <div className="avatar-fallback flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold">{firstName.slice(0, 1).toUpperCase()}</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-themeTextH">{user.name}</p>
                <p className="truncate text-[11px] text-themeText/50">{user.email}</p>
              </div>
              <CircleHelp className="h-4 w-4 shrink-0 text-themeText/35" aria-hidden="true" />
            </div>
          </div>
        </aside>

        <div className="app-main min-w-0">
          <header className="app-topbar sticky top-0 z-40 flex h-[76px] items-center justify-between px-4 sm:px-6 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <div className="brand-mark flex h-9 w-9 shrink-0 items-center justify-center rounded-xl lg:hidden"><Sparkles className="h-[18px] w-[18px]" /></div>
              <div className="min-w-0">
                <p className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-themeText/45 lg:block">FocusForge / {activePage.label}</p>
                <h1 className="truncate font-display text-base font-bold text-themeTextH sm:text-lg">{currentPage === 'dashboard' ? `Good to see you, ${firstName}` : activePage.label}</h1>
              </div>
              <span className="presence-chip hidden items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold sm:inline-flex">
                <span className="presence-dot h-1.5 w-1.5 rounded-full" />
                {activeUsersCount} focusing now
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="topbar-streak flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold sm:hidden">
                <Flame className="h-4 w-4 text-themeAccent" />{streak}
              </div>
              <ThemeToggleButton className="app-theme-toggle" theme={theme} onToggle={toggleTheme} />
              {user.avatarUrl && <img src={user.avatarUrl} alt="Profile" className="h-9 w-9 rounded-full border border-themeBorder object-cover lg:hidden" />}
            </div>
          </header>

          <main className="app-content px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="mx-auto w-full max-w-[1440px]"
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="app-footer hidden px-10 py-5 text-center text-[11px] lg:block">
            &copy; {new Date().getFullYear()} FocusForge <span className="mx-2 opacity-30">/</span> Make room for the work that matters.
          </footer>
        </div>
      </div>

      <nav className="mobile-nav fixed inset-x-3 bottom-3 z-50 grid grid-cols-6 gap-1 rounded-2xl border p-2 lg:hidden" aria-label="Mobile navigation">
        {pages.map(({ id, label, icon: Icon }) => {
          const isActive = currentPage === id;
          return (
            <button
              key={id}
              onClick={() => setCurrentPage(id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={label}
              className={`mobile-nav-item flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[9px] font-semibold transition-all ${isActive ? 'is-active' : ''}`}
            >
              <Icon className="h-[17px] w-[17px]" />
              <span className="max-w-full truncate">{label === 'Focus session' ? 'Focus' : label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
