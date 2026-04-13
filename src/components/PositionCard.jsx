import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Users, ExternalLink, Linkedin, Globe, MapPin, Calendar, Clock, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { isRejected } from '../services/dataService';

const MetricStep = ({ label, count, active, color, icon: Icon }) => (
  <div className="flex-1 flex flex-col items-center gap-1">
    <div className={clsx(
      "w-full h-2 rounded-full transition-all duration-300",
      active ? color : "bg-surface-container-high"
    )} />
    <span className="text-[10px] uppercase tracking-wider font-extrabold text-on-surface-variant/80 flex items-center gap-1">
      {Icon && <Icon className="w-3 h-3" />}
      {label}
    </span>
    <span className="text-sm font-bold text-on-surface">{isNaN(parseFloat(count)) ? 0 : count}</span>
  </div>
);

const PositionCard = ({ position }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { stages, insights, sourceCounts } = position;

  const getSourceIcon = (source) => {
    const s = String(source || '').toLowerCase();
    if (s.includes('linkedin')) return <Linkedin className="w-3 h-3 text-primary" />;
    if (s.includes('naukri')) return <Globe className="w-3 h-3 text-surface-tint" />;
    return <Globe className="w-3 h-3 text-outline" />;
  };

  return (
    <div className="no-line-card shadow-ambient transition-all duration-300 hover:shadow-lg overflow-hidden">
      {/* Summary View - Focused on Sourcing as requested */}
      <div 
        className="p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between cursor-pointer hover:bg-surface-container-low transition-colors gap-6"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4 xl:gap-6 w-full xl:w-1/3">
          <div className="w-10 h-10 xl:w-12 xl:h-12 bg-primary/5 rounded-stitch flex items-center justify-center text-primary shrink-0">
            <Users className="w-5 h-5 xl:w-6 xl:h-6" />
          </div>
          <div className="overflow-hidden">
            <h3 className="text-base xl:text-lg font-semibold text-on-surface leading-tight truncate">{position.name}</h3>
            <p className="text-[10px] xl:text-xs text-on-surface-variant flex items-center gap-1">
              <Clock className="w-3 h-3" /> Updated {position.lastUpdated}
            </p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-between xl:justify-start gap-2 sm:gap-4 xl:gap-6 xl:px-8 xl:border-x xl:border-outline-variant/10 w-full overflow-x-auto no-scrollbar">
          <MetricStep label="LinkedIn" count={sourceCounts.LinkedIn} active={sourceCounts.LinkedIn > 0} color="bg-primary" icon={Linkedin} />
          <MetricStep label="Naukri" count={sourceCounts.Naukri} active={sourceCounts.Naukri > 0} color="bg-surface-tint" icon={Globe} />
          <MetricStep label="Ref" count={sourceCounts.Reference} active={sourceCounts.Reference > 0} color="bg-secondary" />
          <MetricStep label="Rec" count={sourceCounts.Recruiter} active={sourceCounts.Recruiter > 0} color="bg-[#737686]" />
          <div className="hidden sm:block w-px h-8 bg-outline-variant/20 mx-1 shrink-0" />
          <MetricStep label="Total" count={stages.applied} active={stages.applied > 0} color="bg-primary-dim" />
        </div>

        <div className="flex items-center justify-between xl:justify-end gap-6 xl:gap-10 xl:pl-10 w-full xl:w-1/4 border-t xl:border-t-0 pt-4 xl:pt-0 border-outline-variant/10">
          <div className="flex flex-col xl:items-end">
            <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">Conversion</span>
            <span className="text-xl font-bold text-secondary">
              {insights.overallConversion !== undefined ? `${insights.overallConversion}%` : '0%'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="xl:hidden text-[10px] font-black uppercase text-outline">View Details</span>
            {isExpanded ? <ChevronUp className="w-5 h-5 text-outline" /> : <ChevronDown className="w-5 h-5 text-outline" />}
          </div>
        </div>
      </div>

      {/* Expanded View */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-outline-variant/5 bg-surface-container-lowest"
          >
            <div className="p-4 sm:p-8 flex flex-col xl:flex-row gap-8">
              {/* Detailed Funnel */}
              <div className="w-full xl:w-80 bg-surface-container-low p-6 rounded-stitch shrink-0">
                <h4 className="text-sm font-bold text-on-surface uppercase tracking-wider mb-6">Hiring Funnel</h4>
                <div className="space-y-4">
                  {(() => {
                    const funnelData = [
                      { label: 'Applied', count: stages.applied, color: 'bg-primary-dim', width: '100%' },
                      ...(position.statusDistribution || [])
                        .filter(s => s.label.toLowerCase() !== 'applied' && s.label.toLowerCase() !== 'total' && s.label.trim() !== '')
                        .slice(0, 5)
                        .map(s => ({
                          label: s.label,
                          count: s.count,
                          color: isRejected(s.label) ? 'bg-error' : 'bg-primary',
                          width: `${Math.min(100, (s.count / (stages.applied || 1)) * 100)}%`
                        }))
                    ];
                    return funnelData.map((s) => (
                      <div key={s.label} className="space-y-1">
                        <div className="flex justify-between text-[10px] uppercase tracking-wider">
                          <span className="text-on-surface-variant font-extrabold">{s.label}</span>
                          <span className="text-on-surface font-black">{s.count}</span>
                        </div>
                        <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }} 
                            animate={{ width: s.width }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={clsx("h-full rounded-full transition-all duration-500", s.color)}
                          />
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
              
              {/* Insights & Source */}
              <div className="flex-1 space-y-6 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                  <div className="bg-surface p-4 lg:p-5 rounded-stitch">
                    <p className="text-[10px] text-outline font-bold uppercase mb-2">Interview to Offer</p>
                    <p className="text-xl lg:text-2xl font-semibold text-primary">{insights.interviewToOfferRate}%</p>
                  </div>
                  <div className="bg-surface p-4 lg:p-5 rounded-stitch">
                    <p className="text-[10px] text-outline font-bold uppercase mb-2">Offer Acceptance</p>
                    <p className="text-xl lg:text-2xl font-semibold text-secondary">{insights.offerAcceptanceRate}%</p>
                  </div>
                  <div className="bg-surface p-4 lg:p-5 rounded-stitch">
                    <p className="text-[10px] text-outline font-bold uppercase mb-2">R1/R2 Bottlenecks</p>
                    <p className="text-xl lg:text-2xl font-semibold text-error flex items-center gap-2">
                       {insights.bottlenecks.r1 + insights.bottlenecks.r2} <AlertCircle className="w-4 h-4" />
                    </p>
                    {insights.bottlenecks.r1 > 5 && <p className="text-[10px] text-error mt-1">High volume stuck in R1</p>}
                  </div>
                </div>

                {stages.interview > 10 && stages.joined === 0 && (
                  <div className="bg-error/5 border border-error/10 p-4 rounded-stitch flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-error" />
                    <div className="text-xs">
                      <p className="font-bold text-error">Critical Bottleneck Detected</p>
                      <p className="text-on-surface-variant">This position has {stages.interview} interviews but 0 joins. Check conversion from R3 to Offer.</p>
                    </div>
                  </div>
                )}

                <div className="bg-surface p-6 rounded-stitch">
                  <h4 className="text-sm font-bold text-on-surface uppercase tracking-wider mb-4">Candidate Breakdown</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[10px] uppercase tracking-widest text-outline font-bold border-b border-outline-variant/10">
                          <th className="pb-3 text-left pl-2">Candidate Name</th>
                          <th className="pb-3 text-center">Exp</th>
                          <th className="pb-3 px-4">Status</th>
                          <th className="pb-3">Source</th>
                          <th className="pb-3 text-right pr-4">Notice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/5">
                        {position.candidatesList.map((c, i) => {
                          const expStr = String(c.experience || '');
                          const displayExp = expStr ? (expStr.toLowerCase().includes('yrs') ? expStr : `${expStr}yrs`) : '--';
                          
                          return (
                          <tr key={i} className="hover:bg-surface-container-low transition-colors group">
                            <td className="py-4 pl-2 font-medium text-on-surface">
                              <div className="flex flex-col">
                                <span className="text-sm font-semibold">{c.candidateName}</span>
                                <span className="text-[10px] text-on-surface-variant font-normal">
                                  {c.company || c.currentCompany || c.currentCompanyName || c.organization || 'Private Co.'}
                                  {c.designation && ` • ${c.designation}`}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 text-center text-xs text-on-surface-variant font-bold">
                              {displayExp}
                            </td>
                            <td className="py-4 px-4">
                              <span className={clsx(
                                "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap",
                                c.derivedStage === 'Joined' ? "bg-secondary/10 text-secondary" : 
                                c.derivedStage === 'Offered' ? "bg-primary-container/10 text-primary-container" :
                                isRejected(c.currentStatus) ? "bg-error/10 text-error" : "bg-surface-dim text-outline"
                              )}>
                                {c.currentStatus || 'Applied'}
                              </span>
                            </td>
                            <td className="py-4 text-sm text-on-surface-variant">
                              <div className="flex items-center gap-2">
                                {getSourceIcon(c.source)}
                                <span className="text-xs">{c.source}</span>
                              </div>
                            </td>
                            <td className="py-4 text-right text-xs font-semibold text-primary pr-4">
                              {c.noticePeriod || 'N/A'}
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PositionCard;
