import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, Home, Users, BarChart2, Settings, ChevronRight, Briefcase, History, AlertCircle, Linkedin, Globe, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import DashboardLayout from './components/DashboardLayout';
import KPIRow from './components/KPIRow';
import PositionCard from './components/PositionCard';
import ExcelUpload from './components/ExcelUpload';
import ChartsSection from './components/ChartsSection';
import UploadHistory from './components/UploadHistory';
import AnalyticsPage from './components/AnalyticsPage';
import { aggregateRecruitmentData, isRejected } from './services/dataService';
import { fetchCandidatesFromCloud, syncCandidatesToCloud } from './lib/supabaseService';

const App = () => {
  const [data, setData] = useState(null);
  const [uploadHistory, setUploadHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Overview');
  const [showUpload, setShowUpload] = useState(false);
  const [timeFilter, setTimeFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Load history and last data from Supabase/localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('uploadHistory');
    if (savedHistory) {
      setUploadHistory(JSON.parse(savedHistory).slice(0, 2));
    }

    const loadCloudData = async () => {
      const cloudData = await fetchCandidatesFromCloud();
      if (cloudData) {
        setData(cloudData);
        localStorage.setItem('lastProcessedData', JSON.stringify(cloudData));
      } else {
        // Fallback to local
        const savedData = localStorage.getItem('lastProcessedData');
        if (savedData) {
          try {
            const parsed = JSON.parse(savedData);
            if (parsed?.rawData) {
                parsed.rawData.forEach(row => {
                    if (row.applicationDate) row.applicationDate = new Date(row.applicationDate);
                    if (row.joiningDate) row.joiningDate = new Date(row.joiningDate);
                    if (row.offeredDate) row.offeredDate = new Date(row.offeredDate);
                });
            }
            setData(parsed);
          } catch (e) {
            console.error("Failed to load saved data");
          }
        }
      }
    };
    
    loadCloudData();
  }, []);

  const handleDataLoaded = async (processedData, fileName, timestamp) => {
    setData(processedData);
    // Keep only last 2 in history
    const newHistory = [{ name: fileName, timestamp }, ...uploadHistory].slice(0, 2);
    setUploadHistory(newHistory);
    localStorage.setItem('uploadHistory', JSON.stringify(newHistory));
    localStorage.setItem('lastProcessedData', JSON.stringify(processedData));
    setShowUpload(false);
    
    // Non-blocking sync to Supabase
    syncCandidatesToCloud(processedData.rawData);
  };

  const filteredData = React.useMemo(() => {
    if (!data) return data;
    
    let filteredRows = data.rawData;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      // Use String() coercion so numeric/non-string Excel values don't throw TypeError
      const str = (val) => (val != null ? String(val).toLowerCase() : '');
      filteredRows = filteredRows.filter(c =>
        str(c.candidateName).includes(query) ||
        str(c.positionName).includes(query) ||
        str(c.currentStatus).includes(query) ||
        str(c.source).includes(query) ||
        str(c.location).includes(query) ||
        str(c.recruiter).includes(query) ||
        str(c.hiringManager).includes(query) ||
        str(c.company).includes(query) ||
        str(c.derivedStage).includes(query) ||
        str(c.designation).includes(query)
      );
    }

    if (timeFilter !== 'All') {
      const now = new Date();
      let startOfRange = null;
      let endOfRange = now;

      let bypassFilter = false;

      if (timeFilter === 'Week') {
        startOfRange = new Date();
        startOfRange.setDate(now.getDate() - 7);
        startOfRange.setHours(0,0,0,0);
      } else if (timeFilter === 'Month') {
        startOfRange = new Date();
        startOfRange.setMonth(now.getMonth() - 1);
        startOfRange.setHours(0,0,0,0);
      } else if (timeFilter === 'Custom') {
        if (!startDate && !endDate) {
          bypassFilter = true;
        } else {
          startOfRange = startDate ? new Date(startDate) : null;
          if (startOfRange) startOfRange.setHours(0,0,0,0);
          endOfRange = endDate ? new Date(endDate) : null;
          if (endOfRange) endOfRange.setHours(23,59,59,999);
          
          // Auto-swap dates if the user inputs them backwards
          if (startOfRange && endOfRange && startOfRange > endOfRange) {
             const temp = startOfRange;
             startOfRange = endOfRange;
             endOfRange = temp;
             
             // Ensure hours are still bounded properly after swap
             startOfRange.setHours(0,0,0,0);
             endOfRange.setHours(23,59,59,999);
          }
        }
      }

      if (!bypassFilter) {
        filteredRows = filteredRows.filter(c => {
          if (!c.applicationDate) return false; // Strictly filters out missing dates when time bound is active
          const appDate = new Date(c.applicationDate);
          if (isNaN(appDate.getTime())) return false;
          
          if (startOfRange && appDate < startOfRange) return false;
          if (endOfRange && appDate > endOfRange) return false;
          
          return true;
        });
      }
    }

    return aggregateRecruitmentData(filteredRows);
  }, [data, searchQuery, timeFilter, startDate, endDate]);

  const filteredPositions = filteredData?.positions || [];

  const renderOverview = () => (
    <div className="space-y-10">
      <KPIRow kpis={filteredData.globalKPIs} />
      <ChartsSection data={filteredData} />
      
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
          <h2 className="text-xl font-semibold text-on-surface">Active Positions ({filteredPositions.length})</h2>
          <button onClick={() => setActiveTab('Positions')} className="text-sm font-medium text-primary hover:bg-primary/5 px-3 py-1.5 rounded-stitch transition-colors w-fit">Manage All</button>
        </div>
        <div className="space-y-4">
          {filteredPositions.map((pos) => (
            <PositionCard key={pos.id} position={pos} />
          ))}
        </div>
      </section>

      <UploadHistory history={uploadHistory} />
    </div>
  );

  const renderPositions = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-on-surface">Active Positions ({filteredPositions.length})</h2>
      </div>
      <div className="space-y-4">
        {filteredPositions.map((pos) => (
          <PositionCard key={pos.id} position={pos} />
        ))}
      </div>
    </div>
  );

  const renderCandidates = () => {
    const allCandidates = (filteredData?.positions || []).flatMap(p => p.candidatesList);
    const filteredCandidates = allCandidates;

    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-on-surface">Talent Pipeline</h2>
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-1">Live Database Tracking</p>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-3xl font-black text-primary/10 tracking-tighter -mb-2">{filteredCandidates.length}</span>
            <span className="text-[10px] text-outline font-extrabold uppercase tracking-widest">Database Size</span>
          </div>
        </div>
        
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-outline font-black border-b border-outline-variant/10">
                <th className="pb-5 pl-4">Candidate Profile</th>
                <th className="pb-5">Position</th>
                <th className="pb-5 text-center">Exp</th>
                <th className="pb-5 px-6">Status</th>
                <th className="pb-5">Age</th>
                <th className="pb-5 text-right pr-4">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {filteredCandidates.map((c, i) => {
                let age = '--';
                if (c.applicationDate) {
                  const diffTime = Math.abs(new Date() - new Date(c.applicationDate));
                  age = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                }
                const expStr = String(c.experience || '');
                const displayExp = expStr ? (expStr.toLowerCase().includes('yrs') ? expStr : `${expStr}yrs`) : '--';

                return (
                  <tr key={i} className="hover:bg-surface-container-low/50 transition-all duration-300 group">
                    <td className="py-6 pl-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">{c.candidateName}</span>
                        <span className="text-[10px] text-on-surface-variant font-medium mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]">
                          {c.company || 'Private Co.'} {c.designation && ` • ${c.designation}`}
                        </span>
                      </div>
                    </td>
                    <td className="py-6">
                      <span className="text-sm font-semibold text-on-surface-variant leading-none">{c.positionName}</span>
                    </td>
                    <td className="py-6 text-center">
                      <span className="text-xs font-black text-on-surface-variant bg-surface-container-high px-2 py-1 rounded-md">
                        {displayExp}
                      </span>
                    </td>
                    <td className="py-6 px-6">
                      <span className={clsx(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap inline-flex items-center justify-center",
                        c.derivedStage === 'Joined' ? "bg-secondary/10 text-secondary border border-secondary/20" : 
                        c.derivedStage === 'Offered' ? "bg-primary-container/10 text-primary-container border border-primary-container/20" :
                        isRejected(c.currentStatus) ? "bg-error/10 text-error border border-error/20" : "bg-surface-dim/50 text-outline border border-outline/10"
                      )}>
                        {c.currentStatus || c.derivedStage}
                      </span>
                    </td>
                    <td className="py-6 whitespace-nowrap">
                      <span className="text-xs font-bold text-outline">{age}d</span>
                    </td>
                    <td className="py-6 text-right pr-4">
                      <span className="text-xs font-semibold text-on-surface-variant">{c.source}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden flex flex-col gap-4">
          {filteredCandidates.map((c, i) => {
            const expStr = String(c.experience || '');
            const displayExp = expStr ? (expStr.toLowerCase().includes('yrs') ? expStr : `${expStr}yrs`) : '--';

            return (
              <div key={i} className="bg-surface-container-low p-5 rounded-stitch shadow-sm border border-outline-variant/5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex flex-col">
                    <span className="text-base font-bold text-on-surface">{c.candidateName}</span>
                    <span className="text-xs text-on-surface-variant">{c.positionName}</span>
                  </div>
                  <span className={clsx(
                    "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider",
                    c.derivedStage === 'Joined' ? "bg-secondary/10 text-secondary" : 
                    c.derivedStage === 'Offered' ? "bg-primary-container/10 text-primary-container" :
                    isRejected(c.currentStatus) ? "bg-error/10 text-error" : "bg-outline/10 text-outline"
                  )}>
                    {c.currentStatus || c.derivedStage}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-outline-variant/10">
                  <div className="flex flex-col">
                    <span className="text-[8px] uppercase tracking-widest text-outline font-bold">Experience</span>
                    <span className="text-xs font-black text-on-surface">{displayExp}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[8px] uppercase tracking-widest text-outline font-bold">Source</span>
                    <span className="text-xs font-black text-on-surface">{c.source}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAnalytics = () => <AnalyticsPage data={filteredData} />;

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-2xl xl:text-3xl font-semibold text-on-surface mb-1">
            {activeTab === 'Overview' ? 'Hiring Command Center' : activeTab}
          </h1>
          <p className="text-on-surface-variant text-sm">
            {activeTab === 'Overview' ? 'Real-time talent acquisition intelligence' : `Detailed data for ${activeTab.toLowerCase()}`}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 w-full xl:w-auto items-center">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex items-center bg-surface-container-lowest rounded-stitch w-full sm:w-auto overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all">
              <Calendar className="absolute left-3 w-4 h-4 text-outline pointer-events-none" />
              <select
                className="bg-transparent text-on-surface pl-10 pr-8 py-2 border-none outline-none text-sm font-bold appearance-none cursor-pointer w-full"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="All">All Time</option>
                <option value="Week">Past Week</option>
                <option value="Month">Past Month</option>
                <option value="Custom">Custom Range</option>
              </select>
              <div className="absolute right-3 pointer-events-none">
                <Filter className="w-3 h-3 text-outline" />
              </div>
            </div>
            
            {timeFilter === 'Custom' && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-surface-container-lowest text-on-surface px-3 py-2 rounded-stitch border-none outline-none text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all w-32"
                />
                <span className="text-outline text-xs font-bold">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-surface-container-lowest text-on-surface px-3 py-2 rounded-stitch border-none outline-none text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all w-32"
                />
              </div>
            )}
          </div>

          <div className="relative flex-1 w-full sm:w-64 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
            <input
              type="text"
              placeholder={
                activeTab === 'Overview' ? 'Filter dashboard stats...' :
                activeTab === 'Positions' ? 'Search active roles...' :
                activeTab === 'Candidates' ? 'Search talent pipeline...' :
                'Search analytics...'
              }
              className="bg-surface-container-lowest text-on-surface pl-10 pr-4 py-2 rounded-stitch border-none outline-none w-full text-sm focus:ring-2 focus:ring-primary/20 transition-all font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowUpload(true)}
            className="cta-primary flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-95 transition-all whitespace-nowrap w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" /> Import Excel
          </button>
        </div>
      </header>

      {filteredData ? (
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'Overview' && renderOverview()}
          {activeTab === 'Positions' && renderPositions()}
          {activeTab === 'Candidates' && renderCandidates()}
          {activeTab === 'Analytics' && renderAnalytics()}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="bg-surface-container-low rounded-full p-8 mb-6 ring-8 ring-surface-container-lowest shadow-inner">
            <Briefcase className="w-16 h-16 text-primary opacity-60" />
          </div>
          <h2 className="text-2xl font-semibold mb-3 text-on-surface">Welcome to Hiring Hub</h2>
          <p className="text-on-surface-variant max-w-sm mb-8 leading-relaxed">
            Your intelligence center is ready. Import an Excel file to see real-time pipeline analytics and hiring metrics.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => setShowUpload(true)}
              className="cta-primary px-8"
            >
              Import Now
            </button>
          </div>
          
          {uploadHistory.length > 0 && (
            <div className="mt-20 w-full max-w-4xl mx-auto opacity-70">
               <UploadHistory history={uploadHistory} />
            </div>
          )}
        </div>
      )}

      {showUpload && <ExcelUpload onDataLoaded={handleDataLoaded} onClose={() => setShowUpload(false)} />}
    </DashboardLayout>
  );
};

export default App;
