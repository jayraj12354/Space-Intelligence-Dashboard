# 🛰️ Space Intelligence Dashboard

A premium, production-grade mission control dashboard for tracking the International Space Station (ISS) and space news in real-time.

## 🚀 Features

### 1. ISS Live Tracking
- **Real-time Map:** Interactive Leaflet map with custom satellite markers and trajectory paths.
- **Dynamic Stats:** Live tracking of Latitude, Longitude, and current speed (calculated via Haversine formula).
- **People in Space:** Live list of astronauts currently aboard the ISS and other spacecraft.

### 2. News Dashboard
- **Category Intel:** Filtered space news across categories like Technology, Science, and Missions.
- **Search & Sort:** Quickly find articles and sort them by date or source.
- **Smart Caching:** LocalStorage integration to ensure fast loads and reduced API calls.

### 3. AI Chatbot
- **Mistral-7B Powered:** Intelligent chatbot integrated via Hugging Face.
- **Context-Aware:** The bot only answers based on the live dashboard data (ISS stats + News).
- **Premium UI:** Floating glassmorphism chat interface with typing indicators and message history.

### 4. Data Visualization
- **Speed Analytics:** Live line charts showing ISS velocity trends.
- **Distribution Intel:** Pie charts showing the breakdown of news topics.
- **Trajectory Logs:** Bar charts tracking the orbital path.

## 🛠️ Tech Stack
- **Framework:** React + TypeScript (Vite)
- **Styling:** Tailwind CSS + Glassmorphism UI
- **Animations:** Framer Motion
- **Charts:** Recharts
- **Maps:** Leaflet.js
- **State Management:** Zustand
- **Data Fetching:** TanStack React Query + Axios
- **AI:** Hugging Face Inference API (Mistral-7B)

## 📦 Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/jayraj12354/Space-Intelligence-Dashboard.git
   cd Space-Intelligence-Dashboard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and add:
   ```env
   VITE_NEWS_API_KEY=your_newsdata_api_key
   VITE_AI_TOKEN=your_huggingface_token
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   ```

## 🌐 Deployment
This project is configured for one-click deployment on **Vercel**.

```bash
npx vercel --prod
```

---
*Built for the FOAI End Semester Project.*
