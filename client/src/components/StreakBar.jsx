import React from 'react';
import { Flame, Snowflake } from 'lucide-react';

function StreakBar({ currentStreak = 0, freezesLeft = 0 }) {
  return (
    <div className="bg-themeCard border border-themeBorder rounded-none px-6 py-4 flex items-center justify-between w-full shadow-sm transition-all duration-300">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-themeAccent/10 border border-themeAccent/20 text-themeAccent">
          <Flame className="w-5 h-5 fill-current" />
        </div>
        <div>
          <p className="text-[9px] text-themeText/50 font-bold uppercase tracking-widest">Active Streak</p>
          <p className="text-sm font-black text-themeTextH font-mono">{currentStreak} Days</p>
        </div>
      </div>

      <div className="h-8 w-[1px] bg-themeBorder" />

      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-sky-500/10 border border-sky-500/20 text-sky-500">
          <Snowflake className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[9px] text-themeText/50 font-bold uppercase tracking-widest">Streak Freezes</p>
          <p className="text-sm font-black text-themeTextH font-mono">{freezesLeft} Left</p>
        </div>
      </div>
    </div>
  );
}

export default StreakBar;
