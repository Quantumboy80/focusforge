import React from 'react';

function Heatmap({ data = {} }) {
  const rows = 7;
  const cols = 22;
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Intensity color mapping using orange highlights
  const colorMap = (percentage) => {
    if (!percentage || percentage === 0) return 'bg-themeBg border-themeBorder/40';
    if (percentage < 35) return 'bg-orange-500/20 border-orange-500/20 text-orange-600';
    if (percentage < 70) return 'bg-orange-500/50 border-orange-500/30 text-orange-300';
    return 'bg-themeAccent border-orange-600 text-white shadow-[0_0_8px_rgba(255,107,0,0.25)]';
  };

  const getCellData = (rowIdx, colIdx) => {
    const today = new Date();
    const daysAgo = (cols - 1 - colIdx) * 7 + (today.getDay() - rowIdx);
    const cellDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const dateString = cellDate.toISOString().split('T')[0];
    const completion = data[dateString] || 0;
    return { dateString, completion };
  };

  return (
    <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between mb-4 border-b border-themeBorder pb-3">
        <div>
          <h3 className="text-sm font-black text-themeTextH uppercase tracking-wider">Consistency Heatmap</h3>
          <p className="text-[10px] text-themeText/50 font-bold uppercase tracking-wider mt-0.5">Study completion mapping</p>
        </div>
        
        {/* Heatmap Legend */}
        <div className="flex items-center gap-1.5 text-[9px] text-themeText/60 font-bold uppercase font-mono">
          <span>Less</span>
          <div className="w-2.5 h-2.5 bg-themeBg border border-themeBorder/40" />
          <div className="w-2.5 h-2.5 bg-orange-500/20 border border-orange-500/20" />
          <div className="w-2.5 h-2.5 bg-orange-500/50 border border-orange-500/30" />
          <div className="w-2.5 h-2.5 bg-themeAccent border border-orange-600" />
          <span>More</span>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 select-none scrollbar-thin">
        {/* Day names */}
        <div className="flex flex-col justify-between text-[10px] text-themeText/50 font-bold uppercase py-1">
          {dayNames.map((name, i) => (
            <span key={name} className={i % 2 === 0 ? 'opacity-0' : ''}>
              {name}
            </span>
          ))}
        </div>

        {/* Grid Blocks */}
        <div className="flex gap-[4px]">
          {Array.from({ length: cols }).map((_, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-[4px]">
              {Array.from({ length: rows }).map((_, rowIdx) => {
                const { dateString, completion } = getCellData(rowIdx, colIdx);
                const isFuture = new Date(dateString) > new Date();

                return (
                  <div
                    key={rowIdx}
                    title={isFuture ? 'Future date' : `${dateString}: ${completion}% completion`}
                    className={`w-3.5 h-3.5 rounded-none border transition-all duration-250 cursor-pointer ${
                      isFuture ? 'bg-themeBg/30 border-themeBorder/10' : colorMap(completion)
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Heatmap;
