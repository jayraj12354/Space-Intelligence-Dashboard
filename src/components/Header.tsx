import React from 'react';
import { motion } from 'framer-motion';
import { Satellite, Radio, Clock, Rocket, Newspaper, BarChart3, MessageCircle } from 'lucide-react';
import { useStore } from '../stores/useStore';

const tabs = [
  { id: 'iss' as const, label: 'ISS Tracker', icon: <Satellite size={16} /> },
  { id: 'news' as const, label: 'News Intel', icon: <Newspaper size={16} /> },
  { id: 'charts' as const, label: 'Analytics', icon: <BarChart3 size={16} /> },
];

export default function Header() {
  const { activeTab, setActiveTab } = useStore();
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="glass-strong sticky top-0 z-50 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <motion.div
          className="flex items-center gap-3 shrink-0"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center">
              <Rocket size={18} className="text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-neon-green animate-pulse" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold gradient-text leading-tight">SPACE INTEL</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">Dashboard v2.0</p>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-medium transition-all duration-300 ${
                activeTab === tab.id ? 'text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 rounded-lg border border-neon-blue/30"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.icon}</span>
              <span className="relative z-10 hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Status Bar */}
        <motion.div
          className="flex items-center gap-4 shrink-0"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="hidden md:flex items-center gap-2 text-xs text-gray-400">
            <Radio size={12} className="text-neon-green animate-pulse" />
            <span>LIVE</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-neon-blue">
            <Clock size={12} />
            <span>{time.toUTCString().slice(17, 25)} UTC</span>
          </div>
        </motion.div>
      </div>
    </header>
  );
}
