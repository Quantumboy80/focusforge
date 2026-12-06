import { useState } from 'react';
import { Target, Award, Plus, Trash2 } from 'lucide-react';
import openPeepsSitting from '../assets/openpeeps/peep-sitting-10.svg';

function Goals({ goals, addGoal, deleteGoal }) {
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('dsa');
  const [newMins, setNewMins] = useState(30);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addGoal(newTitle, newCategory, newMins);
    setNewTitle('');
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'dsa':
        return 'bg-themeAccent/10 border-themeAccent/20 text-themeAccent';
      case 'dev':
        return 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400';
      case 'ml':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400';
      default:
        return 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400';
    }
  };

  return (
    <div className="page-shell page-goals space-y-7 animate-fadeIn">
      {/* Header Banner */}
      <div className="border-b border-themeBorder pb-6">
        <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
          Study Goals
        </h2>
        <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
          Define your targets and track commitments
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Add Goal Panel */}
        <div className="goal-create-card bg-themeCard border border-themeBorder rounded-none p-6 h-fit shadow-sm">
          <h3 className="text-sm font-black text-themeTextH mb-4 flex items-center gap-2 uppercase tracking-wider border-b border-themeBorder pb-3">
            <Target className="w-4 h-4 text-themeAccent" />
            <span>Forge New Goal</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Goal Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Master React Hooks"
                required
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-medium"
              />
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-medium"
              >
                <option value="dsa">DSA (Data Structures & Algos)</option>
                <option value="dev">Dev / System Design</option>
                <option value="ml">Machine Learning</option>
                <option value="custom">Custom Projects</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5">Daily Target (Minutes)</label>
              <input
                type="number"
                value={newMins}
                onChange={(e) => setNewMins(e.target.value)}
                min="15"
                max="480"
                required
                className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-3 text-xs uppercase tracking-widest transition-colors"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              Add Commitment
            </button>
          </form>
        </div>

        {/* Goals List Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm">
            <h3 className="text-sm font-black text-themeTextH mb-6 flex items-center gap-2 uppercase tracking-wider border-b border-themeBorder pb-3">
              <Award className="w-4.5 h-4.5 text-themeAccent" />
              <span>Active Commitments</span>
            </h3>

            <div className="space-y-3">
              {goals.length === 0 ? (
                <div className="openpeeps-empty-state">
                  <div className="openpeeps-empty-art" aria-hidden="true">
                    <img src={openPeepsSitting} alt="" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-themeTextH">A clear page is a good place to start.</p>
                    <p className="mt-1 text-xs leading-relaxed text-themeText/70">Create one small daily commitment and build from there.</p>
                  </div>
                </div>
              ) : (
                goals.map((g) => (
                  <div
                    key={g.id}
                    className="bg-themeBg border border-themeBorder p-4 flex items-center justify-between hover:border-themeAccent transition-all duration-300 group"
                  >
                    <div>
                      <h4 className="font-bold text-themeTextH uppercase text-xs">
                        {g.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1.5 text-[9px] font-bold uppercase tracking-wider font-mono">
                        <span className={`px-2 py-0.5 border border-themeBorder ${getCategoryColor(g.category)}`}>
                          {g.category}
                        </span>
                        <span className="text-themeText/50">{g.dailyMinutes} mins/day</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold uppercase tracking-wider px-3 py-1">
                        Active
                      </span>

                      <button
                        onClick={() => deleteGoal(g.id)}
                        className="p-1.5 border border-themeBorder hover:border-red-500 text-themeText/50 hover:text-red-500 transition-colors"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Goals;
