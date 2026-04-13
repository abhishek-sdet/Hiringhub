import React from 'react';
import { Users, Briefcase, Clock, FileCheck, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const KPIItem = ({ label, value, icon: Icon, color, description, list }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-surface-container-lowest p-6 rounded-stitch flex items-center justify-between shadow-ambient flex-1 border border-outline-variant/5 hover:border-primary/20 transition-all duration-300 relative group overflow-visible"
  >
    <div className="flex flex-col relative z-10">
      <p className="text-on-surface-variant text-[10px] uppercase tracking-wider font-extrabold mb-1">{label}</p>
      <h3 className="text-3xl font-black text-on-surface leading-none">{isNaN(value) ? 0 : value}</h3>
      {description && <p className="text-[9px] text-outline font-bold mt-2 leading-tight uppercase tracking-tighter opacity-70">{description}</p>}
    </div>
    <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-inner relative z-10 ${color}`}>
      <Icon className="w-6 h-6" />
    </div>

    {/* Tooltip on Hover */}
    {list && list.length > 0 && (
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-56 bg-white rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:-translate-y-1 transition-all duration-200 z-[100] shadow-xl border border-outline-variant/20 pointer-events-none p-4">
        <p className="text-[9px] uppercase tracking-widest text-primary font-black mb-3 border-b border-outline-variant/20 pb-2">Active Pipeline</p>
        <ul className="space-y-1.5 max-h-40 overflow-hidden">
          {list.slice(0, 6).map((name, i) => (
            <li key={i} className="text-xs font-bold text-on-surface-variant truncate flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-outline-variant/30 hidden sm:block" />
              {name}
            </li>
          ))}
          {list.length > 6 && (
            <li className="text-[10px] text-outline font-black mt-3 pt-2 border-t border-outline-variant/10 text-center italic">
              +{list.length - 6} Additional Candidates
            </li>
          )}
        </ul>
      </div>
    )}
  </motion.div>
);

const KPIRow = ({ kpis }) => {
  if (!kpis) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6 w-full overflow-visible">
      <KPIItem 
        label="Total Positions" 
        value={kpis.totalPositions} 
        icon={Briefcase} 
        color="bg-primary/10 text-primary" 
        description="Active roles in management"
      />
      <KPIItem 
        label="Total Candidates" 
        value={kpis.totalCandidates} 
        icon={Users} 
        color="bg-secondary/10 text-secondary" 
        description="Global talent pool volume"
      />
      <KPIItem 
        label="In Interview" 
        value={kpis.interviewsInProgress} 
        icon={Clock} 
        color="bg-surface-tint/10 text-surface-tint" 
        description="Active (Excluding rejections)"
        list={kpis.interviewList}
      />
      <KPIItem 
        label="Offers Extended" 
        value={kpis.offersExtended} 
        icon={FileCheck} 
        color="bg-primary-container/10 text-primary-container" 
        description="Selection confirmed"
        list={kpis.offerList}
      />
      <KPIItem 
        label="Total Joins" 
        value={kpis.totalJoins} 
        icon={CheckCircle2} 
        color="bg-secondary-fixed/50 text-secondary" 
        description="Success Conversions"
        list={kpis.joinList}
      />
    </div>
  );
};

export default KPIRow;
