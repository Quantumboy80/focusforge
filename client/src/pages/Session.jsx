import { useState } from 'react';
import PomodoroTimer from '../components/PomodoroTimer';
import { Hourglass, CheckCircle2, ListFilter, AlertCircle } from 'lucide-react';

function Session({ tasks, addStudySession }) {
  const [selectedTask, setSelectedTask] = useState('');
  const [customMins, setCustomMins] = useState(25);
  const [manualTitle, setManualTitle] = useState('');
  const [manualTopic, setManualTopic] = useState('dsa');
  const [manualMins, setManualMins] = useState(25);
  const [logSuccess, setLogSuccess] = useState(false);

  const incompleteTasks = tasks.filter(t => !t.done);

  const handleTimerComplete = () => {
    const title = selectedTask || 'Self-Guided Study';
    const matchedTask = tasks.find(t => t.title === selectedTask);
    const topic = matchedTask ? matchedTask.topic : 'custom';
    addStudySession(title, topic, customMins);
    setLogSuccess(true);
    setTimeout(() => setLogSuccess(false), 3000);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const title = manualTitle.trim() || 'Self-Guided Study';
    addStudySession(title, manualTopic, manualMins);
    setManualTitle('');
    setLogSuccess(true);
    setTimeout(() => setLogSuccess(false), 3000);
  };

  return (
    <div className="page-shell page-session space-y-7 animate-fadeIn">
      {/* Header Banner */}
      <div className="border-b border-themeBorder pb-6">
        <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
          Study Workspace
        </h2>
        <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
          Ticking countdowns & session logging
        </p>
      </div>

      {logSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
          <CheckCircle2 className="w-4.5 h-4.5" />
          Session logged successfully! Streak updated & progress recorded.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left pane: Active Pomodoro workstation */}
        <div className="session-timer-card bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm flex flex-col items-center">
          <h3 className="w-full text-sm font-black text-themeTextH mb-6 flex items-center gap-2 uppercase tracking-wider border-b border-themeBorder pb-3">
            <Hourglass className="w-4 h-4 text-themeAccent" />
            <span>Interactive Timer</span>
          </h3>

          {/* Config form */}
          <div className="w-full space-y-4 mb-6">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 flex items-center gap-1">
                <ListFilter className="w-3 h-3" /> Select Target Task
              </label>
              <select
                value={selectedTask}
                onChange={(e) => setSelectedTask(e.target.value)}
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
              >
                <option value="">-- Self-Guided Focus --</option>
                {incompleteTasks.map(t => (
                  <option key={t.id} value={t.title}>{t.title} ({t.mins}m)</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Timer Blocks (Minutes)</label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 25, 45, 60].map(m => (
                  <button
                    key={m}
                    onClick={() => setCustomMins(m)}
                    className={`py-2 text-xs font-bold uppercase tracking-wider border ${
                      customMins === m
                        ? 'bg-themeAccent border-themeAccent text-white'
                        : 'border-themeBorder bg-themeBg hover:border-themeAccent text-themeText'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <PomodoroTimer
            defaultMinutes={customMins}
            activeTaskTitle={selectedTask}
            onComplete={handleTimerComplete}
          />
        </div>

        {/* Right pane: Fast Session Logger */}
        <div className="session-log-card bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm">
          <h3 className="text-sm font-black text-themeTextH mb-6 flex items-center gap-2 uppercase tracking-wider border-b border-themeBorder pb-3">
            <CheckCircle2 className="w-4.5 h-4.5 text-themeAccent" />
            <span>Manual Session Logger</span>
          </h3>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Session Topic / Description</label>
              <input
                type="text"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="e.g. Completed LeetCode Graph Recursion"
                required
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Category</label>
                <select
                  value={manualTopic}
                  onChange={(e) => setManualTopic(e.target.value)}
                  className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
                >
                  <option value="dsa">DSA</option>
                  <option value="dev">Dev</option>
                  <option value="ml">Machine Learning</option>
                  <option value="custom">Custom Project</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Minutes Completed</label>
                <input
                  type="number"
                  value={manualMins}
                  onChange={(e) => setManualMins(Number(e.target.value))}
                  min="5"
                  max="480"
                  required
                  className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
                />
              </div>
            </div>

            <div className="bg-themeBg/50 border border-themeBorder p-4 flex gap-3 items-start text-themeText/60 mb-4">
              <AlertCircle className="w-5 h-5 text-themeAccent flex-shrink-0" />
              <p className="text-[10px] leading-relaxed uppercase font-bold">
                Logging study sessions instantly updates your progress analytics, completes matching tasks, and expands streaks.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-3.5 text-xs uppercase tracking-widest transition-colors"
            >
              Log Session Instantly
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Session;
