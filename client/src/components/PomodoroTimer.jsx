import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

function PomodoroTimer({ defaultMinutes = 25, activeTaskTitle, onComplete }) {
  const [seconds, setSeconds] = useState(defaultMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const completionHandled = useRef(false);
  const totalSeconds = defaultMinutes * 60;

  useEffect(() => {
    let interval = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    } else if (seconds === 0 && !completionHandled.current) {
      completionHandled.current = true;
      setIsActive(false);
      if (onComplete) onComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, seconds, onComplete]);

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const strokeDashoffset = 565.48 - (565.48 * (totalSeconds - seconds)) / totalSeconds;

  return (
    <div className="pomodoro-card bg-themeCard border border-themeBorder rounded-none p-6 flex flex-col items-center max-w-sm w-full shadow-sm relative overflow-hidden transition-all duration-300">
      {activeTaskTitle && (
        <div className="text-center mb-4 z-10 w-full px-2 border-b border-themeBorder pb-3">
          <span className="text-[9px] text-themeAccent uppercase font-black tracking-widest block mb-1">Focusing On</span>
          <p className="text-xs font-bold text-themeTextH truncate uppercase">{activeTaskTitle}</p>
        </div>
      )}

      {/* Circular Dial */}
      <div className="relative w-48 h-48 flex items-center justify-center mb-6">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="90"
            className="stroke-themeBg fill-none"
            strokeWidth="6"
          />
          <circle
            cx="100"
            cy="100"
            r="90"
            className="stroke-themeAccent fill-none"
            strokeWidth="6"
            strokeDasharray="565.48"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.3s linear' }}
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-3xl font-mono font-black tracking-tight text-themeTextH select-none">
            {formatTime(seconds)}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-themeText/50 font-bold mt-1">
            {isActive ? 'Flowing' : 'Paused'}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 w-full z-10">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`flex-1 flex items-center justify-center gap-2 font-bold py-2.5 px-4 text-xs uppercase tracking-wider transition-colors ${
            isActive
              ? 'bg-themeAccent hover:bg-themeAccentHover text-white'
              : 'bg-themeAccent hover:bg-themeAccentHover text-white'
          }`}
        >
          {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          {isActive ? 'Pause' : 'Start'}
        </button>

        <button
          onClick={() => {
            completionHandled.current = false;
            setIsActive(false);
            setSeconds(defaultMinutes * 60);
          }}
          className="p-2.5 bg-themeBg hover:bg-themeCard border border-themeBorder text-themeText hover:text-themeTextH transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default PomodoroTimer;
