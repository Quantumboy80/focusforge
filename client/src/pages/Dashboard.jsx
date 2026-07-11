import React, { useState } from 'react';
import TaskCard from '../components/TaskCard';
import StreakBar from '../components/StreakBar';
import InsightCard from '../components/InsightCard';
import PomodoroTimer from '../components/PomodoroTimer';
import Heatmap from '../components/Heatmap';
import { Calendar, Sparkles, RefreshCw, Plus } from 'lucide-react';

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

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask(quickTitle, quickTopic, quickMins);
    setQuickTitle('');
  };

  // Convert sessions list into heatmap data format { "YYYY-MM-DD": 100 }
  const getHeatmapData = () => {
    const map = {};
    sessions.forEach(s => {
      const dateStr = s.timestamp.split('T')[0];
      // Increment completion rate per session logged on that date
      map[dateStr] = (map[dateStr] || 0) + 34; // 3 sessions = 102% completion
    });
    return map;
  };

  const activeRationale = "We prioritized your active commitments based on daily targets. You have completed " + 
    tasks.filter(t => t.done).length + " out of " + tasks.length + " tasks today. Keep it up!";

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-themeBorder pb-6">
        <div>
          <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
            Dashboard
          </h2>
          <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
            Focus & consistency monitoring
          </p>
        </div>
        <div className="w-full md:w-auto">
          <StreakBar currentStreak={streak} freezesLeft={freezes} />
        </div>
      </div>

      {/* Main Grid System */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Columns - Tasks & Heatmap */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Tasks */}
          <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6 border-b border-themeBorder pb-3">
              <h3 className="text-sm font-black text-themeTextH uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-themeAccent" />
                <span>Today's Plan</span>
              </h3>
              
              <span className="text-[10px] font-bold text-themeAccent font-mono bg-themeAccent/10 border border-themeAccent/20 px-2.5 py-1">
                {new Date().toISOString().split('T')[0]}
              </span>
            </div>

            {/* Quick Task Injector */}
            <form onSubmit={handleQuickAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6 bg-themeBg/50 border border-themeBorder p-4">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  placeholder="Inject quick task..."
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  required
                  className="w-full bg-themeCard border border-themeBorder px-3 py-2 text-xs focus:outline-none focus:border-themeAccent text-themeTextH font-medium"
                />
              </div>
              <div>
                <select
                  value={quickTopic}
                  onChange={(e) => setQuickTopic(e.target.value)}
                  className="w-full bg-themeCard border border-themeBorder px-3 py-2 text-xs focus:outline-none focus:border-themeAccent text-themeTextH font-medium"
                >
                  <option value="dsa">DSA</option>
                  <option value="dev">Dev</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1 bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-2 text-xs uppercase tracking-wider transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            <div className="space-y-3">
              {tasks.length === 0 ? (
                <p className="text-xs text-themeText/50 font-mono py-4 text-center">No tasks generated today.</p>
              ) : (
                tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={(id, done) => toggleTask(id, done)}
                    onStartTimer={handleStartTimer}
                  />
                ))
              )}
            </div>
          </div>

          {/* Staggered Heatmap Grid */}
          <Heatmap data={getHeatmapData()} />
        </div>

        {/* Right Column - Pomodoro & AI Insights */}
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
