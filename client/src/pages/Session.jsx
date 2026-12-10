import { useState } from 'react';
import PomodoroTimer from '../components/PomodoroTimer';
import { Hourglass, CheckCircle2, ListFilter, AlertCircle } from 'lucide-react';
import DropdownSelect from '../components/ui/DropdownSelect';
import RecallLoopPanel from '../components/RecallLoopPanel';

function Session({ tasks, addStudySession, recallCards = [], addRecallCard, reviewRecallCard }) {
  const [selectedTask, setSelectedTask] = useState('');
  const [customMins, setCustomMins] = useState(25);
  const [manualTitle, setManualTitle] = useState('');
  const [manualTopic, setManualTopic] = useState('dsa');
  const [manualMins, setManualMins] = useState(25);
  const [logSuccess, setLogSuccess] = useState(false);
  const [recallPrompt, setRecallPrompt] = useState('');
  const [recallQueued, setRecallQueued] = useState(false);

  const incompleteTasks = tasks.filter(t => !t.done);
  const taskOptions = [
    { value: '', label: '-- Self-Guided Focus --' },
    ...incompleteTasks.map(t => ({ key: t.id, value: t.title, label: `${t.title} (${t.mins}m)` }))
  ];

  const handleTimerComplete = () => {
    const title = selectedTask || 'Self-Guided Study';
    const matchedTask = tasks.find(t => t.title === selectedTask);
    const topic = matchedTask ? matchedTask.topic : 'custom';
    addStudySession(title, topic, customMins);

    const prompt = recallPrompt.trim();
    if (prompt && addRecallCard) {
      addRecallCard({
        prompt,
        taskId: matchedTask?.id || null,
        taskTitle: matchedTask?.title || null,
        topic
      });
      setRecallPrompt('');
    }

    setRecallQueued(Boolean(prompt && addRecallCard));
    setLogSuccess(true);
    setTimeout(() => setLogSuccess(false), 4000);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const title = manualTitle.trim() || 'Self-Guided Study';
    addStudySession(title, manualTopic, manualMins);
    setManualTitle('');
    setRecallQueued(false);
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
          Focus blocks, deliberate recall, and session logging
        </p>
      </div>

      {logSuccess && (
        <div className="bg-themeAccent/5 border border-themeAccent/20 text-themeTextH p-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2" role="status" aria-live="polite">
          <CheckCircle2 className="w-4 h-4 text-themeAccent" />
          <span>
            Session logged successfully. Streak and progress updated.
            {recallQueued ? ' Recall question added to your due queue.' : ''}
          </span>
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
              <DropdownSelect
                ariaLabel="Select target task"
                value={selectedTask}
                onValueChange={setSelectedTask}
                options={taskOptions}
              />
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Timer Blocks (Minutes)</label>
              <DropdownSelect
                ariaLabel="Timer block duration"
                value={customMins}
                onValueChange={setCustomMins}
                options={[15, 25, 45, 60].map((minutes) => ({ value: minutes, label: `${minutes} minutes` }))}
              />
            </div>
          </div>

          <PomodoroTimer
            key={customMins}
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
                <DropdownSelect
                  ariaLabel="Session category"
                  value={manualTopic}
                  onValueChange={setManualTopic}
                  options={[
                    { value: 'dsa', label: 'DSA' },
                    { value: 'dev', label: 'Dev' },
                    { value: 'ml', label: 'Machine Learning' },
                    { value: 'custom', label: 'Custom Project' }
                  ]}
                />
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

      <RecallLoopPanel
        cards={recallCards}
        recallPrompt={recallPrompt}
        onPromptChange={setRecallPrompt}
        onReview={reviewRecallCard}
      />
    </div>
  );
}

export default Session;
