import { motion } from 'framer-motion';
import { Check, Play } from 'lucide-react';

function TaskCard({ task, onToggle, onStartTimer }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={!task.done ? { y: -2 } : undefined}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`group relative flex items-center justify-between p-4 border transition-all duration-300 ${
        task.done
          ? 'bg-themeBg/50 border-themeBorder/40 text-themeText/40'
          : 'bg-themeCard border-themeBorder hover:border-themeAccent text-themeText'
      }`}
    >
      <div className="flex items-center gap-4 z-10">
        {/* Checkbox Trigger */}
        <button
          onClick={() => onToggle && onToggle(task.id, !task.done)}
          aria-label={`${task.done ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`}
          className={`w-6 h-6 border flex items-center justify-center transition-all ${
            task.done
              ? 'bg-themeAccent border-themeAccent text-white'
              : 'border-themeBorder bg-themeBg hover:border-themeAccent'
          }`}
        >
          {task.done && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        <div>
          <p
            className={`text-sm font-bold transition-all duration-300 ${
              task.done ? 'line-through text-themeText/30' : 'text-themeTextH'
            }`}
          >
            {task.title}
          </p>
          <span className="text-[10px] text-themeText/60 font-mono mt-1 inline-flex items-center gap-1.5 uppercase font-bold">
            <span className="px-2 py-0.5 border border-themeBorder bg-themeBg text-themeText">
              {task.topic || 'General'}
            </span>
            &bull;
            <span className="text-themeAccent">{task.mins} mins</span>
          </span>
        </div>
      </div>

      {!task.done && (
        <button
          onClick={() => onStartTimer && onStartTimer(task)}
          aria-label={`Start focus timer for ${task.title}`}
          className="z-10 flex items-center gap-1 bg-themeAccent/10 border border-themeAccent/20 hover:bg-themeAccent text-themeText hover:text-white text-[10px] font-black uppercase tracking-widest px-3.5 py-2 transition-all duration-200"
        >
          <Play className="w-3 h-3 fill-current" />
          Focus
        </button>
      )}
    </motion.div>
  );
}

export default TaskCard;
