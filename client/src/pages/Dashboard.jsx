import { useMemo, useState } from 'react';
import TaskCard from '../components/TaskCard';
import StreakBar from '../components/StreakBar';
import InsightCard from '../components/InsightCard';
import PomodoroTimer from '../components/PomodoroTimer';
import Heatmap from '../components/Heatmap';
import { Calendar, CheckCircle2, Clock3, ListFilter, Plus } from 'lucide-react';

const isToday = (timestamp, todayKey) => {
  if (!timestamp) return false;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return false;
  const localKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return localKey === todayKey;
};

function Dashboard({
  tasks,
  streak,
  freezes,
  toggleTask,
  addTask,
  addStudySession,
  sessions
}) {
  const [activeTask, setActiveTask] = useState(null);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickTopic, setQuickTopic] = useState('dsa');
  const [quickMins, setQuickMins] = useState(30);
  const [taskFilter, setTaskFilter] = useState('all');

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  }).format(today);

  const completedCount = tasks.filter((task) => task.done).length;
  const pendingCount = tasks.length - completedCount;
  const completionPercent = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const todayMinutes = sessions
    .filter((session) => isToday(session.timestamp, todayKey))
    .reduce((total, session) => total + (Number(session.durationMins) || 0), 0);
  const remainingMinutes = tasks
    .filter((task) => !task.done)
    .reduce((total, task) => total + (Number(task.mins) || 0), 0);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    if (taskFilter === 'open') return !task.done;
    if (taskFilter === 'done') return task.done;
    return true;
  }), [tasks, taskFilter]);

  const handleStartTimer = (task) => {
    setActiveTask(task);
  };

  const handleTimerComplete = () => {
    if (activeTask) {
      toggleTask(activeTask.id, true);
      addStudySession(activeTask.title, activeTask.topic, activeTask.mins);
      setActiveTask(null);
    }
  };

  const handleQuickAdd = (event) => {
    event.preventDefault();
    if (!quickTitle.trim()) return;
    addTask(quickTitle.trim(), quickTopic, quickMins);
    setQuickTitle('');
  };

  const getHeatmapData = () => {
    const map = {};
    sessions.forEach((session) => {
      const date = new Date(session.timestamp);
      if (Number.isNaN(date.getTime())) return;
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      map[dateKey] = Math.min(100, (map[dateKey] || 0) + 34);
    });
    return map;
  };

  const activeRationale = `You have completed ${completedCount} of ${tasks.length} planned tasks. ${todayMinutes} minutes of focus logged today — keep your momentum going.`;
  const filters = [
    { id: 'all', label: 'All', count: tasks.length },
    { id: 'open', label: 'To do', count: pendingCount },
    { id: 'done', label: 'Done', count: completedCount }
  ];

  return (
    <div className="page-shell page-dashboard space-y-7 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-themeBorder pb-6">
        <div>
          <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">Dashboard</h2>
          <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
            Focus & consistency monitoring
          </p>
        </div>
        <div className="w-full md:w-auto">
          <StreakBar currentStreak={streak} freezesLeft={freezes} />
        </div>
      </div>

      <section aria-labelledby="daily-focus-heading" className="dashboard-overview bg-themeCard border border-themeBorder p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] text-themeAccent uppercase font-black tracking-widest mb-1">{todayLabel}</p>
            <h3 id="daily-focus-heading" className="text-lg font-black text-themeTextH uppercase tracking-tight">Today's focus</h3>
          </div>
          <div className="flex items-center gap-2 text-xs text-themeText/70 font-mono">
            <span className="w-2 h-2 rounded-full bg-themeAccent" />
            {pendingCount === 0 && tasks.length > 0 ? 'Plan complete — nice work' : `${pendingCount} task${pendingCount === 1 ? '' : 's'} left to tackle`}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-themeBg border border-themeBorder p-4">
            <div className="flex items-center gap-2 text-themeText/60 text-[10px] font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-themeAccent" /> Plan progress
            </div>
            <p className="mt-2 text-2xl font-black font-mono text-themeTextH">{completedCount}<span className="text-themeText/40 text-sm"> / {tasks.length}</span></p>
            <div className="mt-3 h-1.5 bg-themeCard border border-themeBorder overflow-hidden" role="progressbar" aria-label="Today's task completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completionPercent}>
              <div className="h-full bg-themeAccent transition-all duration-500" style={{ width: `${completionPercent}%` }} />
            </div>
          </div>
          <div className="bg-themeBg border border-themeBorder p-4">
            <div className="flex items-center gap-2 text-themeText/60 text-[10px] font-bold uppercase tracking-wider">
              <Clock3 className="w-4 h-4 text-themeAccent" /> Focus logged
            </div>
            <p className="mt-2 text-2xl font-black font-mono text-themeTextH">{todayMinutes}<span className="text-themeText/40 text-sm"> min</span></p>
            <p className="mt-1 text-[10px] text-themeText/45 font-mono">From sessions completed today</p>
          </div>
          <div className="bg-themeBg border border-themeBorder p-4">
            <div className="flex items-center gap-2 text-themeText/60 text-[10px] font-bold uppercase tracking-wider">
              <ListFilter className="w-4 h-4 text-themeAccent" /> Time remaining
            </div>
            <p className="mt-2 text-2xl font-black font-mono text-themeTextH">{remainingMinutes}<span className="text-themeText/40 text-sm"> min</span></p>
            <p className="mt-1 text-[10px] text-themeText/45 font-mono">Estimated across open tasks</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
          <section aria-labelledby="today-plan-heading" className="page-panel bg-themeCard border border-themeBorder p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b border-themeBorder pb-3">
              <h3 id="today-plan-heading" className="text-sm font-black text-themeTextH uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-themeAccent" /> Today's plan
              </h3>
              <span className="text-[10px] font-bold text-themeAccent font-mono bg-themeAccent/10 border border-themeAccent/20 px-2.5 py-1 self-start sm:self-auto">
                {todayKey}
              </span>
            </div>

            <form onSubmit={handleQuickAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-5 bg-themeBg/50 border border-themeBorder p-4" aria-label="Add a task to today's plan">
              <div className="sm:col-span-2">
                <label htmlFor="quick-task-title" className="sr-only">Task title</label>
                <input
                  id="quick-task-title"
                  type="text"
                  placeholder="Add a task to today's plan..."
                  value={quickTitle}
                  onChange={(event) => setQuickTitle(event.target.value)}
                  maxLength={120}
                  required
                  className="w-full bg-themeCard border border-themeBorder px-3 py-2 text-xs focus:outline-none focus:border-themeAccent text-themeTextH font-medium"
                />
              </div>
              <div>
                <label htmlFor="quick-task-topic" className="sr-only">Task category</label>
                <select
                  id="quick-task-topic"
                  value={quickTopic}
                  onChange={(event) => setQuickTopic(event.target.value)}
                  className="w-full bg-themeCard border border-themeBorder px-3 py-2 text-xs focus:outline-none focus:border-themeAccent text-themeTextH font-medium"
                >
                  <option value="dsa">DSA</option>
                  <option value="dev">Dev</option>
                  <option value="ml">Machine Learning</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label htmlFor="quick-task-minutes" className="sr-only">Estimated duration</label>
                <select
                  id="quick-task-minutes"
                  value={quickMins}
                  onChange={(event) => setQuickMins(Number(event.target.value))}
                  className="w-full bg-themeCard border border-themeBorder px-3 py-2 text-xs focus:outline-none focus:border-themeAccent text-themeTextH font-medium"
                >
                  {[15, 25, 30, 45, 60, 90].map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
                </select>
              </div>
              <button type="submit" className="w-full flex items-center justify-center gap-1 bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-2 text-xs uppercase tracking-wider transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="Filter tasks">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setTaskFilter(filter.id)}
                  aria-pressed={taskFilter === filter.id}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-colors ${taskFilter === filter.id ? 'bg-themeAccent text-white border-themeAccent' : 'bg-themeBg text-themeText/70 border-themeBorder hover:border-themeAccent'}`}
                >
                  {filter.label} <span className={taskFilter === filter.id ? 'text-white/70' : 'text-themeText/40'}>{filter.count}</span>
                </button>
              ))}
            </div>

            <div className="space-y-3" aria-live="polite">
              {filteredTasks.length === 0 ? (
                <p className="text-xs text-themeText/50 font-mono py-5 text-center border border-dashed border-themeBorder">
                  {tasks.length === 0 ? 'Your plan is clear. Add a task above to get started.' : taskFilter === 'open' ? 'All caught up — every task is complete.' : 'No completed tasks yet. Pick one and make progress.'}
                </p>
              ) : filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} onToggle={toggleTask} onStartTimer={handleStartTimer} />
              ))}
            </div>
          </section>

          <Heatmap data={getHeatmapData()} />
        </div>

        <div className="space-y-8 flex flex-col items-center lg:items-stretch">
          <PomodoroTimer
            defaultMinutes={activeTask ? activeTask.mins : 25}
            activeTaskTitle={activeTask ? activeTask.title : ''}
            onComplete={handleTimerComplete}
          />
          <InsightCard rationale={activeRationale} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
