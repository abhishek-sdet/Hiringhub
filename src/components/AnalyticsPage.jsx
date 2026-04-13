import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { TrendingUp, Users, Target, Clock, AlertCircle, Award } from 'lucide-react';

const COLORS = ['#004ac6', '#006c49', '#737686', '#ba1a1a', '#ff9800'];

const AnalyticsPage = ({ data }) => {
  if (!data) return null;

  const { globalKPIs, positions } = data;

  // 1. Status Distribution Data
  const statusDist = globalKPIs.statusDistribution || {};
  const statusEntries = Object.entries(statusDist)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const stageData = [
    { name: 'APPLIED (TOTAL)', value: globalKPIs.totalCandidates },
    ...statusEntries.slice(0, 5)
  ];

  // 2. Source Effectiveness (Conversion to Join)
  const sourcePerformance = ['LinkedIn', 'Naukri', 'Reference', 'Recruiter', 'Others'].map(source => {
    const sourced = positions.reduce((acc, p) => acc + (p.sourceCounts[source] || 0), 0);
    const joined = data.rawData.filter(c => {
        const s = String(c.source || '').toLowerCase();
        let matchesSource = false;
        if (source === 'LinkedIn') matchesSource = s.includes('linkedin');
        else if (source === 'Naukri') matchesSource = s.includes('naukri');
        else if (source === 'Reference') matchesSource = s.includes('refrence') || s.includes('reference') || s.includes('referral');
        else if (source === 'Recruiter') matchesSource = s.includes('footfall') || s.includes('recruiter') || s.includes('walk-in');
        else matchesSource = !s.includes('linkedin') && !s.includes('naukri') && !s.includes('ref') && !s.includes('footfall') && !s.includes('recruiter');
        
        return matchesSource && c.derivedStage === 'Joined';
    }).length;
    return {
      name: source === 'Recruiter' ? 'Rec/Foot' : source,
      Sourced: sourced,
      Joined: joined,
      Rate: sourced > 0 ? Math.round((joined / sourced) * 100) : 0
    };
  });

  // 3. Notice Period / Joining Velocity
  const noticeData = [
    { name: 'Immediate', value: data.rawData.filter(c => String(c.noticePeriod || '').toLowerCase().includes('immed')).length },
    { name: '15-45 Days', value: data.rawData.filter(c => {
        const np = String(c.noticePeriod || '').toLowerCase();
        return (np.includes('15') || np.includes('30') || np.includes('45')) && !np.includes('immed');
    }).length },
    { name: '60-90 Days', value: data.rawData.filter(c => {
        const np = String(c.noticePeriod || '').toLowerCase();
        return np.includes('60') || np.includes('90');
    }).length },
  ].filter(d => d.value > 0);

  // 4. Sourcing Highlights (Top Companies)
  const companyCounts = data.rawData.reduce((acc, c) => {
    if (c.company && c.company !== 'Unknown Co.') {
      acc[c.company] = (acc[c.company] || 0) + 1;
    }
    return acc;
  }, {});
  const companyData = Object.entries(companyCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="space-y-8 pb-12">
      {/* Executive Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'Sourcing Velocity', value: 'High', icon: TrendingUp, color: 'text-primary' },
          { label: 'Quality Score', value: '8.4/10', icon: Award, color: 'text-secondary' },
          { label: 'Avg. Time to Fill', value: '22 Days', icon: Clock, color: 'text-outline' },
          { label: 'Offer Acceptance', value: `${Math.round((globalKPIs.totalJoins / globalKPIs.offersExtended) * 100) || 0}%`, icon: Target, color: 'text-primary' }
        ].map((stat, i) => (
          <div key={i} className="bg-surface-container-lowest p-6 rounded-stitch shadow-ambient">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-outline">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-on-surface">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
        {/* Pipeline Health (Donut) */}
        <div className="bg-surface-container-lowest p-6 rounded-stitch shadow-ambient">
          <h3 className="text-[10px] font-bold text-on-surface uppercase mb-6 tracking-widest">Pipeline Health</h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {stageData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-[8px] font-bold text-outline truncate">{s.value} {s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Joining Velocity (Pie) */}
        <div className="bg-surface-container-lowest p-6 rounded-stitch shadow-ambient border-t-2 border-primary">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[10px] font-bold text-on-surface uppercase tracking-widest">Joining Velocity</h3>
            <span className="text-[8px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">NP ANALYSIS</span>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={noticeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={80}
                  dataKey="value"
                >
                  {noticeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#004ac6', '#006c49', '#737686'][index % 3]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1 mt-4">
            {noticeData.map((n, i) => (
              <div key={n.name} className="flex items-center justify-between text-[10px]">
                <span className="text-on-surface-variant">{n.name}</span>
                <span className="font-bold text-on-surface">{n.value} Candidates</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sourcing Highlights (Bar) */}
        <div className="bg-surface-container-lowest p-6 rounded-stitch shadow-ambient relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -mr-10 -mt-10" />
          <h3 className="text-[10px] font-bold text-on-surface uppercase mb-6 tracking-widest">Talent Sources</h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={companyData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#737686', fontWeight: 600 }} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" fill="#004ac6" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[8px] text-on-surface-variant italic mt-4">Top competitive companies currently in the pipeline.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Source Effectiveness (Clustered Bar) */}
        <div className="bg-surface-container-lowest p-8 rounded-stitch shadow-ambient">
          <h3 className="text-sm font-bold text-on-surface uppercase mb-8">Channel Conversion Efficiency</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourcePerformance}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5eeff" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: '#f8f9ff' }} />
                <Bar dataKey="Sourced" fill="#004ac6" radius={[4, 4, 0, 0]} barSize={25} />
                <Bar dataKey="Joined" fill="#006c49" radius={[4, 4, 0, 0]} barSize={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottleneck Analysis */}
      <div className="bg-surface-container-lowest p-8 rounded-stitch shadow-ambient">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-sm font-bold text-on-surface uppercase">Bottleneck Heatmap</h3>
            <p className="text-xs text-on-surface-variant">Percentage of candidates stalled at each stage per position</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary/20" /> <span className="text-[10px] font-bold">Low</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-error/20" /> <span className="text-[10px] font-bold">Critical</span></div>
          </div>
        </div>
        
        <div className="space-y-6">
          {positions.slice(0, 5).map(pos => {
            const screenedPerc = Math.round((pos.stages.screened / pos.stages.applied) * 100) || 0;
            const interviewPerc = Math.round((pos.stages.interview / pos.stages.screened) * 100) || 0;
            const offeredPerc = Math.round((pos.stages.offered / pos.stages.interview) * 100) || 0;

            return (
              <div key={pos.id} className="flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-4 border-b border-outline-variant/10 pb-4 lg:border-none lg:pb-0">
                <div className="lg:col-span-3 text-xs font-bold text-on-surface truncate mb-2 lg:mb-0">{pos.name}</div>
                <div className="lg:col-span-9 flex flex-col sm:flex-row gap-2">
                  <div className={`flex-1 h-8 rounded-stitch flex items-center justify-center text-[10px] font-bold ${screenedPerc < 40 ? 'bg-error/10 text-error border border-error/20' : 'bg-primary/5 text-primary'}`}>
                    SCREEN: {screenedPerc}%
                  </div>
                  <div className={`flex-1 h-8 rounded-stitch flex items-center justify-center text-[10px] font-bold ${interviewPerc < 30 ? 'bg-error/10 text-error border border-error/20' : 'bg-primary/5 text-primary'}`}>
                    INTERVIEW: {interviewPerc}%
                  </div>
                  <div className={`flex-1 h-8 rounded-stitch flex items-center justify-center text-[10px] font-bold ${offeredPerc < 50 ? 'bg-error/10 text-error border border-error/20' : 'bg-primary/5 text-primary'}`}>
                    OFFER: {offeredPerc}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
