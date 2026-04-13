import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  AreaChart, Area, LabelList
} from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#004ac6', '#2563eb', '#006c49', '#6cf8bb', '#0053db', '#737686'];

const ChartsSection = ({ data }) => {
  if (!data) return null;

  // Prepare Source Data for Donut
  const sourceData = [
    { name: 'LinkedIn', value: 0 },
    { name: 'Naukri', value: 0 },
    { name: 'Reference', value: 0 },
    { name: 'Recruiter', value: 0 },
    { name: 'Others', value: 0 },
  ];

  data.positions.forEach(pos => {
    sourceData[0].value += pos.sourceCounts.LinkedIn || 0;
    sourceData[1].value += pos.sourceCounts.Naukri || 0;
    sourceData[2].value += pos.sourceCounts.Reference || 0;
    sourceData[3].value += pos.sourceCounts.Recruiter || 0;
    sourceData[4].value += pos.sourceCounts.Others || 0;
  });

  const sourceChartData = sourceData.filter(d => d.value > 0);

  // Prepare Pipeline Data for Funnel (Bar)
  // Prepare Status-Based Pipeline
  const statusDist = data.globalKPIs.statusDistribution || {};
  const statusEntries = Object.entries(statusDist)
    .map(([name, count]) => ({ 
      name: name.length > 20 ? name.slice(0, 17) + '...' : name, 
      count 
    }))
    .sort((a, b) => b.count - a.count);

  const top6Entries = statusEntries.slice(0, 6);
  const top6Count = top6Entries.reduce((sum, s) => sum + s.count, 0);
  const totalCount = data.globalKPIs.totalCandidates;
  const othersCount = totalCount - top6Count;

  const pipelineData = [
    { name: 'APPLIED (TOTAL)', count: totalCount, color: '#004ac6' },
    ...top6Entries.map((s, i) => ({
      ...s,
      color: ['#2563eb', '#0053db', '#006c49', '#6cf8bb', '#737686', '#ba1a1a'][i % 6]
    }))
  ];

  if (othersCount > 0) {
    pipelineData.push({
      name: 'Others',
      count: othersCount,
      color: '#737686' // Using one of the existing neutral-ish colors
    });
  }

  // Prepare Position Comparison
  const positionComparison = data.positions.slice(0, 5).map(pos => ({
    name: pos.name.length > 20 ? pos.name.slice(0, 17) + '...' : pos.name,
    candidates: pos.candidates,
    joined: pos.stages.joined
  }));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
      {/* Source Distribution Donut */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="xl:col-span-4 bg-surface-container-lowest p-6 rounded-stitch shadow-ambient flex flex-col h-[380px] xl:h-80"
      >
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-4">Sourcing Channels</h3>
        <div className="flex-1 w-full min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sourceChartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${value}`}
                labelLine={false}
              >
                {sourceChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  borderRadius: '0.25rem', 
                  border: 'none',
                  boxShadow: '0 10px 25px rgba(11,28,48,0.1)' 
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 xl:mt-2">
          {sourceChartData.map((s, i) => (
            <div key={s.name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="text-[10px] text-on-surface-variant font-medium">{s.name}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Global Pipeline Funnel (Simplified as Bar) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="xl:col-span-4 bg-surface-container-lowest p-6 rounded-stitch shadow-ambient flex flex-col h-[380px] xl:h-80"
      >
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-4">Global Pipeline Funnel</h3>
        <div className="flex-1 w-full min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              layout="vertical" 
              data={pipelineData} 
              margin={{ left: 10, right: 30, top: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#c3c6d7" opacity={0.1} />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                width={100}
                tick={{ fontSize: 10, fill: '#434655', fontWeight: 700 }}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  borderRadius: '0.25rem', 
                  border: 'none',
                  boxShadow: '0 10px 25px rgba(11,28,48,0.1)' 
                }} 
              />
              <Bar 
                dataKey="count" 
                radius={[0, 4, 4, 0]} 
                barSize={12}
              >
                <LabelList dataKey="count" position="right" fontSize={10} fill="#434655" fontWeight={700} offset={10} />
                {pipelineData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Position Comparison */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="xl:col-span-4 bg-surface-container-lowest p-6 rounded-stitch shadow-ambient flex flex-col h-[380px] xl:h-80"
      >
        <h3 className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-4">Top Position Pipelines (Active Work)</h3>
        <div className="flex-1 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={data.positions.slice(0, 5).map(pos => ({
                name: pos.name.length > 20 ? pos.name.slice(0, 17) + '...' : pos.name,
                total: pos.stages.applied,
                interviews: pos.stages.interview
              }))} 
              margin={{ top: 10, bottom: -10 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#c3c6d7" opacity={0.2} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 8, fill: '#434655', fontWeight: 700 }}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#434655' }} />
              <Tooltip 
                cursor={{ fill: '#f1f3f9', opacity: 0.4 }}
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  borderRadius: '0.25rem', 
                  border: 'none',
                  boxShadow: '0 10px 25px rgba(11,28,48,0.1)' 
                }} 
              />
              <Bar dataKey="total" fill="#004ac6" radius={[4, 4, 0, 0]} barSize={20}>
                <LabelList dataKey="total" position="top" fontSize={9} fill="#434655" fontWeight={700} offset={5} />
              </Bar>
              <Bar dataKey="interviews" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={20}>
                <LabelList dataKey="interviews" position="top" fontSize={9} fill="#434655" fontWeight={700} offset={5} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-tighter">Total Pool</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary/40" />
            <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-tighter">Interviews</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ChartsSection;
