import { create } from 'zustand';
import { ISSPosition, TrajectoryPoint, Astronaut, NewsArticle, ChatMessage, SpeedRecord } from '../types';

const loadMessages = (): ChatMessage[] => {
  try {
    const saved = localStorage.getItem('chat_messages');
    return saved ? JSON.parse(saved) : [];
  } catch { return []; }
};

interface DashboardState {
  issPosition: ISSPosition | null;
  trajectory: TrajectoryPoint[];
  speedHistory: SpeedRecord[];
  currentSpeed: number;
  astronauts: Astronaut[];
  articles: NewsArticle[];
  selectedCategory: string;
  searchQuery: string;
  sortBy: 'date' | 'source';
  messages: ChatMessage[];
  isChatOpen: boolean;
  activeTab: 'iss' | 'news' | 'charts';
  setISSPosition: (pos: ISSPosition) => void;
  addTrajectoryPoint: (point: TrajectoryPoint) => void;
  addSpeedRecord: (record: SpeedRecord) => void;
  setCurrentSpeed: (speed: number) => void;
  setAstronauts: (astronauts: Astronaut[]) => void;
  setArticles: (articles: NewsArticle[]) => void;
  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: 'date' | 'source') => void;
  addMessage: (message: ChatMessage) => void;
  clearMessages: () => void;
  toggleChat: () => void;
  setChatOpen: (open: boolean) => void;
  setActiveTab: (tab: 'iss' | 'news' | 'charts') => void;
}

export const useStore = create<DashboardState>((set, get) => ({
  issPosition: null,
  trajectory: [],
  speedHistory: [],
  currentSpeed: 0,
  astronauts: [],
  articles: [],
  selectedCategory: 'all',
  searchQuery: '',
  sortBy: 'date',
  messages: loadMessages(),
  isChatOpen: false,
  activeTab: 'iss',

  setISSPosition: (pos) => set({ issPosition: pos }),

  addTrajectoryPoint: (point) => set((state) => ({
    trajectory: [...state.trajectory.slice(-9), point],
  })),

  addSpeedRecord: (record) => set((state) => ({
    speedHistory: [...state.speedHistory.slice(-9), record],
  })),

  setCurrentSpeed: (speed) => set({ currentSpeed: speed }),
  setAstronauts: (astronauts) => set({ astronauts }),
  setArticles: (articles) => set({ articles }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSortBy: (sort) => set({ sortBy: sort }),

  addMessage: (message) => set((state) => {
    const updated = [...state.messages, message].slice(-50);
    localStorage.setItem('chat_messages', JSON.stringify(updated));
    return { messages: updated };
  }),

  clearMessages: () => {
    localStorage.removeItem('chat_messages');
    set({ messages: [] });
  },

  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
  setChatOpen: (open) => set({ isChatOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
