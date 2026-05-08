import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { TrendingUp, PieChart as PieIcon, Activity } from 'lucide-react';
import { useStore } from '../stores/useStore';

const COLORS = ['#00d4ff', '#8b5cf6', '#00ff88', '#ff6b35', '#ff0080', '#fbbf24'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }} className="font-mono font-semibold">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
};

export default function Charts() {
  const { speedHistory, articles, trajectory } = useStore();

  const speedData = useMemo(() => {
    if (speedHistory.length === 0) {
      return Array.from({ length: 10 }, (_, i) => ({
        timeLabel: `T-${10 - i}`,
        speed: Math.floor(27000 + Math.random() * 1500),
      }));
    }
    return speedHistory;
  }, [speedHistory]);

  const newsDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    articles.forEach(a => {
      const cat = a.category || 'general';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    if (Object.keys(counts).length === 0) {
      return [
        { name: 'Space', value: 4 },
        { name: 'Technology', value: 3 },
        { name: 'Science', value: 2 },
        { name: 'Missions', value: 1 },
      ];
    }
    return Object.entries(counts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));
  }, [articles]);

  const trajectoryData = useMemo(() => {
    return trajectory.map((p, i) => ({
      point: `P${i + 1}`,
      latitude: parseFloat(p.latitude.toFixed(2)),
      longitude: parseFloat(p.longitude.toFixed(2)),
    }));
  }, [trajectory]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
      {/* Speed Chart */}
      <motion.div
        className="glass p-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Activity size={16} className="text-neon-green" />
            ISS Speed Over Time
          </h3>
          <span className="text-[10px] text-gray-500 font-mono">Last {speedData.length} readings</span>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={speedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="speed"
                name="Speed (km/h)"
                stroke="#00ff88"
                strokeWidth={2}
                dot={{ fill: '#00ff88', r: 4, strokeWidth: 2, stroke: '#0a1628' }}
                activeDot={{ r: 6, fill: '#00ff88', stroke: '#00ff88', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* News Distribution Pie */}
        <motion.div
          className="glass p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-5">
            <PieIcon size={16} className="text-neon-purple" />
            News Distribution by Category
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={newsDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {newsDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {newsDistribution.map((item, i) => (
              <div key={item.name} className="flex items-center gap-1.5 text-[10px] text-gray-400">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {item.name}: {item.value}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Trajectory Bar Chart */}
        <motion.div
          className="glass p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-5">
            <TrendingUp size={16} className="text-neon-blue" />
            ISS Trajectory Coordinates
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trajectoryData.length > 0 ? trajectoryData : [{ point: 'Waiting...', latitude: 0, longitude: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="point" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="latitude" name="Latitude" fill="#00d4ff" radius={[4, 4, 0, 0]} />
                <Bar dataKey="longitude" name="Longitude" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
