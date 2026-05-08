import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, RefreshCw, ExternalLink, Clock, User, ArrowUpDown, Filter, AlertCircle, Newspaper } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { useNews } from '../hooks/useNews';
import LoadingSpinner from './LoadingSpinner';

const CATEGORIES = [
  { id: 'all', label: 'All News', emoji: '🌍' },
  { id: 'space', label: 'Space', emoji: '🚀' },
  { id: 'technology', label: 'Technology', emoji: '💻' },
  { id: 'science', label: 'Science', emoji: '🔬' },
  { id: 'missions', label: 'Missions', emoji: '🛸' },
];

export default function NewsDashboard() {
  const { articles, selectedCategory, searchQuery, sortBy, setSelectedCategory, setSearchQuery, setSortBy } = useStore();
  const { fetchNews, loading, error } = useNews();
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchNews(selectedCategory);
  }, [selectedCategory]);

  const filteredArticles = useMemo(() => {
    let result = [...articles];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime();
      return a.sourceName.localeCompare(b.sourceName);
    });
    return result;
  }, [articles, searchQuery, sortBy]);

  const formatDate = (d: string) => {
    try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch { return d; }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
      {/* Category Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-300 ${
              selectedCategory === cat.id
                ? 'bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 text-white border border-neon-blue/40 shadow-neon-blue'
                : 'glass text-gray-400 hover:text-white hover:border-white/20'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Search & Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-9 pr-4 py-2.5 glass text-xs text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue/40 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy(sortBy === 'date' ? 'source' : 'date')}
            className="glass px-3 py-2 flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
          >
            <ArrowUpDown size={12} />
            {sortBy === 'date' ? 'By Date' : 'By Source'}
          </button>
          <button
            onClick={() => { localStorage.removeItem(`news_cache_${selectedCategory}`); fetchNews(selectedCategory); }}
            className="glass px-3 py-2 flex items-center gap-1.5 text-xs text-gray-400 hover:text-neon-blue transition-colors"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="glass p-4 flex items-center gap-3 border-l-2 border-neon-orange">
          <AlertCircle size={16} className="text-neon-orange shrink-0" />
          <p className="text-xs text-gray-300">{error} — Showing cached/fallback articles.</p>
        </div>
      )}

      {/* Articles */}
      {loading ? (
        <LoadingSpinner text="Scanning news feeds..." />
      ) : (
        <>
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <Filter size={10} />
            Showing {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredArticles.map((article, idx) => (
                <motion.article
                  key={article.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass overflow-hidden group hover:border-neon-blue/30 transition-all duration-300"
                >
                  {/* Image */}
                  {article.imageUrl && !imageErrors[article.id] && (
                    <div className="h-40 overflow-hidden">
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={() => setImageErrors(prev => ({ ...prev, [article.id]: true }))}
                      />
                    </div>
                  )}
                  {(!article.imageUrl || imageErrors[article.id]) && (
                    <div className="h-24 bg-gradient-to-br from-space-700 to-space-800 flex items-center justify-center">
                      <Newspaper size={24} className="text-gray-600" />
                    </div>
                  )}
                  <div className="p-4 space-y-3">
                    <h3 className="text-sm font-semibold text-white leading-tight line-clamp-2 group-hover:text-neon-blue transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">{article.description}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <div className="flex items-center gap-3 text-[10px] text-gray-500">
                        <span className="flex items-center gap-1"><User size={9} /> {article.author}</span>
                        <span className="flex items-center gap-1"><Clock size={9} /> {formatDate(article.pubDate)}</span>
                      </div>
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] text-neon-blue hover:text-neon-purple transition-colors font-medium"
                      >
                        Read More <ExternalLink size={9} />
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-neon-blue/10 text-neon-blue border border-neon-blue/20">
                        {article.sourceName}
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
          {filteredArticles.length === 0 && (
            <div className="text-center py-16 text-gray-500 text-sm">
              <Newspaper size={32} className="mx-auto mb-3 opacity-30" />
              No articles found. Try a different search or category.
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
