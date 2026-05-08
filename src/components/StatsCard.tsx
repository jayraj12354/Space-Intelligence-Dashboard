import React from 'react';
import { motion } from 'framer-motion';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}

export default function StatsCard({ icon, label, value, sub, color = '#00d4ff' }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03, boxShadow: `0 0 30px ${color}33` }}
      transition={{ duration: 0.3 }}
      className="glass p-5 flex flex-col gap-2 relative overflow-hidden group cursor-default"
    >
      <div className="absolute top-0 left-0 w-full h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: `${color}18`, color }}>
          {icon}
        </div>
        <span className="text-xs uppercase tracking-widest text-gray-400 font-medium">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white font-mono">{value}</div>
      {sub && <div className="text-xs text-gray-500">{sub}</div>}
    </motion.div>
  );
}
