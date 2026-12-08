import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { BarChart3, Clock, CheckSquare, Target } from 'lucide-react';

function Progress({ sessions = [], goals = [] }) {
  // 1. Calculate stats
  const totalMins = sessions.reduce((acc, curr) => acc + curr.durationMins, 0);
  const avgSessionMins = sessions.length > 0 ? Math.round(totalMins / sessions.length) : 0;
  const totalHours = (totalMins / 60).toFixed(1);
  const activeGoals = goals.filter((goal) => goal.isActive !== false).length;

  // 2. Prepare Category breakdown data (Pie Chart)
  const categoryDataMap = {};
  sessions.forEach(s => {
    categoryDataMap[s.topic] = (categoryDataMap[s.topic] || 0) + s.durationMins;
  });

  const pieData = Object.keys(categoryDataMap).map(cat => ({
    name: cat.toUpperCase(),
    value: categoryDataMap[cat]
  }));

  const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];

  // 3. Prepare Daily breakdown data (Bar Chart)
  const dailyDataMap = {};
  // default past 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dailyDataMap[dateStr] = { date: d.toLocaleDateString('en-US', { weekday: 'short' }), mins: 0 };
  }

  sessions.forEach(s => {
    const dateStr = s.timestamp.split('T')[0];
    if (dailyDataMap[dateStr]) {
      dailyDataMap[dateStr].mins += s.durationMins;
    }
  });

  const barData = Object.values(dailyDataMap);

  return (
    <div className="page-shell page-progress space-y-7 animate-fadeIn">
      {/* Header Banner */}
      <div className="border-b border-themeBorder pb-6">
        <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
          Consistency Audit
        </h2>
        <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
          Detailed metrics & learning analytics
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-themeCard border border-themeBorder rounded-none p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-themeAccent/10 border border-themeAccent/20 flex items-center justify-center text-themeAccent">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-[10px] text-themeText/50 font-bold uppercase tracking-wider">Total Focus Time</h4>
            <p className="text-2xl font-black text-themeTextH font-mono mt-0.5">{totalHours} Hours</p>
          </div>
        </div>

        <div className="bg-themeCard border border-themeBorder rounded-none p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-themeAccent/10 border border-themeAccent/20 flex items-center justify-center text-themeAccent">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-[10px] text-themeText/50 font-bold uppercase tracking-wider">Sessions Completed</h4>
            <p className="text-2xl font-black text-themeTextH font-mono mt-0.5">{sessions.length} Blocks</p>
          </div>
        </div>

        <div className="bg-themeCard border border-themeBorder rounded-none p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-themeAccent/10 border border-themeAccent/20 flex items-center justify-center text-themeAccent">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-[10px] text-themeText/50 font-bold uppercase tracking-wider">Average Focus Block</h4>
            <p className="text-2xl font-black text-themeTextH font-mono mt-0.5">{avgSessionMins} Mins</p>
            <p className="mt-1 text-[10px] text-themeText/45">{activeGoals} active goals</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Daily Progress Chart (Bar) */}
        <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm">
          <h3 className="text-xs font-black text-themeTextH mb-6 uppercase tracking-wider border-b border-themeBorder pb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-themeAccent" />
            <span>Weekly Study Volume</span>
          </h3>

          <div className="h-64 w-full">
            {totalMins === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-themeText/50 font-mono">No study data this week.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.1} />
                  <XAxis dataKey="date" stroke="var(--text)" fontSize={10} tickLine={false} />
                  <YAxis stroke="var(--text)" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--bg-card)', 
                      borderColor: 'var(--border)',
                      fontSize: '11px',
                      fontFamily: 'JetBrains Mono',
                      color: 'var(--text-h)'
                    }} 
                  />
                  <Bar dataKey="mins" fill="var(--accent)" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category breakdown (Pie) */}
        <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm">
          <h3 className="text-xs font-black text-themeTextH mb-6 uppercase tracking-wider border-b border-themeBorder pb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-themeAccent" />
            <span>Learning Distribution</span>
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            {pieData.length === 0 ? (
              <span className="text-xs text-themeText/50 font-mono">No category data logged.</span>
            ) : (
              <div className="w-full h-full flex flex-col sm:flex-row items-center justify-around">
                <div className="w-44 h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend list */}
                <div className="space-y-2 text-xs font-mono">
                  {pieData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <div className="w-3 h-3" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="font-bold text-themeTextH">{entry.name}</span>
                      <span className="text-themeText/50">({entry.value}m)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Log */}
      <div className="bg-themeCard border border-themeBorder rounded-none p-6 shadow-sm">
        <h3 className="text-xs font-black text-themeTextH mb-6 uppercase tracking-wider border-b border-themeBorder pb-3">
          Session History Log
        </h3>

        <div className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-xs text-themeText/50 font-mono py-4 text-center">No sessions logged yet.</p>
          ) : (
            sessions.map((s) => (
              <div 
                key={s.id} 
                className="flex items-center justify-between p-4 bg-themeBg border border-themeBorder hover:border-themeAccent transition-all duration-300"
              >
                <div>
                  <h4 className="text-xs font-black text-themeTextH uppercase">{s.title}</h4>
                  <div className="flex items-center gap-2 mt-1 text-[9px] font-bold uppercase tracking-wider font-mono">
                    <span className="text-themeAccent">{s.topic}</span>
                    <span className="text-themeText/50">&bull;</span>
                    <span className="text-themeText/50">{s.durationMins} minutes</span>
                    <span className="text-themeText/50">&bull;</span>
                    <span className="text-themeText/50">{new Date(s.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Progress;
