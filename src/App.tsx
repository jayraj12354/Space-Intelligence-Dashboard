import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useStore } from './stores/useStore';
import Header from './components/Header';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import Charts from './components/Charts';
import Chatbot from './components/Chatbot';

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

export default function App() {
  const { activeTab } = useStore();

  return (
    <div className="min-h-screen flex flex-col">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(10,22,40,0.95)',
            color: '#e2e8f0',
            border: '1px solid rgba(0,212,255,0.2)',
            fontSize: '12px',
            backdropFilter: 'blur(16px)',
          },
        }}
      />
      <Header />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'iss' && <ISSTracker />}
            {activeTab === 'news' && <NewsDashboard />}
            {activeTab === 'charts' && <Charts />}
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="text-center py-4 text-[10px] text-gray-600 border-t border-white/5">
        Space Intelligence Dashboard v2.0 • Built with React + TypeScript + Tailwind CSS
      </footer>
      <Chatbot />
    </div>
  );
}
