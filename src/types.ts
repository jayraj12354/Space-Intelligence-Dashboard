export interface ISSPosition {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface TrajectoryPoint extends ISSPosition {
  speed?: number;
}

export interface Astronaut {
  name: string;
  craft: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string | null;
  sourceName: string;
  author: string;
  pubDate: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface SpeedRecord {
  timestamp: number;
  speed: number;
  timeLabel: string;
}
