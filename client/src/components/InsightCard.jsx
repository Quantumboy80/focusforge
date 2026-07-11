import React from 'react';
import { Sparkles, Compass } from 'lucide-react';

function InsightCard({ rationale }) {
  return (
    <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm relative overflow-hidden transition-all duration-300 w-full">
      <h3 className="text-xs font-black text-themeTextH mb-3.5 flex items-center gap-2 uppercase tracking-wider">
        <div className="flex items-center justify-center w-8 h-8 bg-themeAccent/10 border border-themeAccent/20 text-themeAccent">
          <Sparkles className="w-4 h-4" />
        </div>
        <span>AI Reflection</span>
      </h3>

      <div className="relative border-l-2 border-themeAccent pl-4 py-1">
        <p className="text-xs text-themeText leading-relaxed font-bold italic">
          "{rationale || 'Your plan has been built to optimize depth-first subject consistency. Set up your goals, track sessions, and watch your custom metrics grow.'}"
        </p>
      </div>

      <div className="mt-5 flex justify-between items-center text-[9px] text-themeText/50 font-bold uppercase tracking-widest font-mono border-t border-themeBorder/40 pt-3">
        <span className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-themeAccent" />
          FocusForge Engine
        </span>
        <span className="text-themeAccent">Claude AI</span>
      </div>
    </div>
  );
}

export default InsightCard;
