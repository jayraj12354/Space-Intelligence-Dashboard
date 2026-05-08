import { useState, useCallback } from 'react';
import { useStore } from '../stores/useStore';
import { NewsArticle } from '../types';

const API_KEY = import.meta.env.VITE_NEWS_API_KEY || '';
const CACHE_DURATION = 15 * 60 * 1000;

function getCachedNews(category: string): NewsArticle[] | null {
  try {
    const raw = localStorage.getItem(`news_cache_${category}`);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp < CACHE_DURATION) return data;
    localStorage.removeItem(`news_cache_${category}`);
  } catch {}
  return null;
}

function setCachedNews(category: string, data: NewsArticle[]) {
  try {
    localStorage.setItem(`news_cache_${category}`, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {}
}

const CATEGORIES: Record<string, string> = {
  all: 'space station ISS',
  space: 'space exploration NASA',
  technology: 'space technology satellite',
  science: 'astronomy science universe',
  missions: 'space mission rocket launch',
};

export function useNews() {
  const { setArticles } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async (category: string = 'all') => {
    const cached = getCachedNews(category);
    if (cached) {
      setArticles(cached);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const query = CATEGORIES[category] || CATEGORIES.all;
      const url = `https://newsdata.io/api/1/latest?apikey=${API_KEY}&q=${encodeURIComponent(query)}&language=en&size=10`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.status === 'success' && data.results) {
        const articles: NewsArticle[] = data.results.map((item: any, idx: number) => ({
          id: item.article_id || `article-${idx}`,
          title: item.title || 'Untitled',
          description: item.description || item.content?.substring(0, 200) || 'No description available.',
          link: item.link || '#',
          imageUrl: item.image_url || null,
          sourceName: item.source_name || item.source_id || 'Unknown',
          author: item.creator?.[0] || 'Staff Reporter',
          pubDate: item.pubDate || new Date().toISOString(),
          category: category,
        }));
        setArticles(articles);
        setCachedNews(category, articles);
      } else {
        throw new Error(data.results?.message || 'Failed to fetch news');
      }
    } catch (err: any) {
      console.error('News fetch error:', err);
      setError(err.message || 'Failed to load news. Please try again.');
      // Load fallback data
      const fallback: NewsArticle[] = [
        { id: '1', title: 'ISS Completes 150,000th Orbit Around Earth', description: 'The International Space Station has achieved a remarkable milestone, completing its 150,000th orbit around Earth since its launch in 1998.', link: '#', imageUrl: null, sourceName: 'Space News', author: 'John Smith', pubDate: new Date().toISOString(), category: 'space' },
        { id: '2', title: 'NASA Announces New Artemis Mission Timeline', description: 'NASA has unveiled an updated timeline for its Artemis program, targeting a crewed lunar landing within the next two years.', link: '#', imageUrl: null, sourceName: 'NASA Blog', author: 'Jane Doe', pubDate: new Date(Date.now() - 3600000).toISOString(), category: 'missions' },
        { id: '3', title: 'SpaceX Successfully Launches Starship', description: 'SpaceX has achieved a successful orbital test flight of its Starship vehicle, marking a major milestone in space exploration.', link: '#', imageUrl: null, sourceName: 'SpaceX News', author: 'Elon M.', pubDate: new Date(Date.now() - 7200000).toISOString(), category: 'technology' },
        { id: '4', title: 'James Webb Telescope Discovers New Exoplanet', description: 'The James Webb Space Telescope has identified a potentially habitable exoplanet in the Goldilocks zone of a nearby star system.', link: '#', imageUrl: null, sourceName: 'ESA', author: 'Dr. Sarah', pubDate: new Date(Date.now() - 10800000).toISOString(), category: 'science' },
        { id: '5', title: 'International Crew Arrives at Space Station', description: 'A crew of four astronauts from three different countries has arrived at the ISS for a six-month research mission.', link: '#', imageUrl: null, sourceName: 'Reuters Space', author: 'Alex K.', pubDate: new Date(Date.now() - 14400000).toISOString(), category: 'space' },
      ];
      setArticles(fallback);
    } finally {
      setLoading(false);
    }
  }, [setArticles]);

  return { fetchNews, loading, error };
}
