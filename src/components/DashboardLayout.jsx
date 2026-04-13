import React, { useState } from 'react';
import { Home, Users, Briefcase, BarChart2, Layout, Menu, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';

import logo from '../assets/NEW SDET LOGO.png';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-stitch transition-all duration-200 group",
      active 
        ? "bg-surface-container-highest text-primary" 
        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-primary" : "text-outline group-hover:text-on-surface")} />
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const DashboardLayout = ({ children, activeTab, onTabChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const tabs = [
    { name: 'Overview', icon: Home },
    { name: 'Positions', icon: Briefcase },
    { name: 'Candidates', icon: Users },
    { name: 'Analytics', icon: BarChart2 },
  ];

  const handleTabChange = (name) => {
    onTabChange(name);
    setIsMenuOpen(false);
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-4 mb-10 px-2">
        <img src={logo} alt="SDET Logo" className="w-10 h-10 object-contain" />
        <span className="text-xl font-black text-on-surface tracking-tighter font-space">HiringHub AI</span>
      </div>

      <nav className="flex-1 space-y-2">
        {tabs.map((tab) => (
          <SidebarItem
            key={tab.name}
            icon={tab.icon}
            label={tab.name}
            active={activeTab === tab.name}
            onClick={() => handleTabChange(tab.name)}
          />
        ))}
      </nav>

      <div className="mt-auto">
        <div className="p-4 bg-surface-container rounded-stitch border border-outline-variant/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-surface-dim rounded-full flex items-center justify-center text-on-surface text-[10px] font-black tracking-tighter shadow-inner">AJ</div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-primary leading-none mb-1">Admin Access</p>
              <p className="text-[8px] text-on-surface-variant font-bold leading-none">Intelligence Hub Verified</p>
            </div>
          </div>
        </div>
        
        <div className="mt-2 pt-2 border-t border-outline-variant/10 flex flex-col items-center select-none opacity-25 hover:opacity-60 transition-opacity duration-700">
           <p className="text-[6px] font-black uppercase tracking-[0.4em] text-outline mb-0.5">Architected By</p>
           <p className="font-['Dancing_Script'] text-lg font-bold text-primary">AJ</p>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-surface font-inter overflow-hidden">
      {/* Mobile Header */}
      <div className="xl:hidden fixed top-0 left-0 right-0 h-16 bg-surface-container-low flex items-center justify-between px-6 z-40 border-b border-outline-variant/10">
        <div className="flex items-center gap-3">
          <img src={logo} alt="SDET Logo" className="w-8 h-8 object-contain" />
          <span className="text-lg font-black text-on-surface tracking-tighter font-space">HiringHub AI</span>
        </div>
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 hover:bg-surface-container rounded-full transition-colors"
        >
          {isMenuOpen ? <X className="w-6 h-6 text-primary" /> : <Menu className="w-6 h-6 text-on-surface" />}
        </button>
      </div>

      {/* Sidebar - Desktop */}
      <aside className="hidden xl:flex w-64 bg-surface-container-low flex-col p-6 h-full border-r border-outline-variant/5">
        <SidebarContent />
      </aside>

      {/* Sidebar - Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="xl:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="xl:hidden fixed top-0 left-0 bottom-0 w-72 bg-surface-container-low flex flex-col p-6 z-50 shadow-2xl"
            >
              <div className="flex justify-end mb-4">
                <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-surface-container rounded-full">
                  <X className="w-6 h-6 text-on-surface" />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <main className={cn(
        "flex-1 bg-surface flex flex-col h-full transition-all duration-300 min-w-0",
        "pt-16 xl:pt-0" // Space for mobile header
      )}>
        {/* Topbar - Subtly elevated Workspace */}
        <div className="hidden xl:block h-4 w-full bg-surface" />
        <div className={cn(
          "workspace-surface flex-1 overflow-y-auto shadow-[-20px_0_40px_rgba(11,28,48,0.03)] border-outline-variant/10 min-w-0",
          "rounded-none xl:rounded-tl-[2rem] xl:border-l xl:border-t", // Soften corners on mobile
          "p-4 sm:p-6 xl:p-10" // Smaller padding on mobile
        )}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
