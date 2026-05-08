import { useState, useCallback } from 'react';
import { useStore } from '../stores/useStore';
import { ChatMessage } from '../types';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN || '';
const MODEL = 'mistralai/Mistral-7B-Instruct-v0.2';

export function useChatbot() {
  const { issPosition, currentSpeed, astronauts, articles, addMessage } = useStore();
  const [isTyping, setIsTyping] = useState(false);

  const buildContext = useCallback(() => {
    const issInfo = issPosition
      ? `ISS Position: Latitude ${issPosition.latitude.toFixed(4)}, Longitude ${issPosition.longitude.toFixed(4)}`
      : 'ISS Position: Loading...';
    const speedInfo = `ISS Speed: ${currentSpeed} km/h`;
    const astroInfo = astronauts.length > 0
      ? `People in Space: ${astronauts.length} astronauts — ${astronauts.map(a => `${a.name} (${a.craft})`).join(', ')}`
      : 'People in Space: Data loading...';
    const newsInfo = articles.length > 0
      ? `Recent News (${articles.length} articles):\n${articles.slice(0, 5).map((a, i) => `${i + 1}. "${a.title}" - ${a.sourceName} (${new Date(a.pubDate).toLocaleDateString()})`).join('\n')}`
      : 'News: No articles loaded yet.';

    return `${issInfo}\n${speedInfo}\n${astroInfo}\n${newsInfo}`;
  }, [issPosition, currentSpeed, astronauts, articles]);

  const sendMessage = useCallback(async (userText: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: Date.now(),
    };
    addMessage(userMsg);
    setIsTyping(true);

    try {
      const context = buildContext();
      const prompt = `<s>[INST] You are Space Intelligence Assistant. You can ONLY answer questions using the dashboard data provided below. Do NOT use any external knowledge. If asked about anything outside this data, politely say you can only help with dashboard information.

DASHBOARD DATA:
${context}

User question: ${userText} [/INST]`;

      const response = await fetch(`https://api-inference.huggingface.co/models/${MODEL}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 300,
            temperature: 0.7,
            top_p: 0.95,
            return_full_text: false,
          },
        }),
      });

      const data = await response.json();
      let reply = '';

      if (Array.isArray(data) && data[0]?.generated_text) {
        reply = data[0].generated_text.trim();
      } else if (data.error) {
        if (data.error.includes('loading')) {
          reply = '🔄 The AI model is warming up. Please try again in a moment.';
        } else {
          reply = generateLocalResponse(userText, context);
        }
      } else {
        reply = generateLocalResponse(userText, context);
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: Date.now(),
      };
      addMessage(botMsg);
    } catch (err) {
      const context = buildContext();
      const fallbackReply = generateLocalResponse(userText, context);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: fallbackReply,
        timestamp: Date.now(),
      };
      addMessage(botMsg);
    } finally {
      setIsTyping(false);
    }
  }, [addMessage, buildContext]);

  return { sendMessage, isTyping };
}

function generateLocalResponse(question: string, context: string): string {
  const q = question.toLowerCase();
  const lines = context.split('\n');

  if (q.includes('position') || q.includes('where') || q.includes('location') || q.includes('lat') || q.includes('lon')) {
    return `📍 ${lines[0] || 'ISS position data is loading...'}`;
  }
  if (q.includes('speed') || q.includes('fast') || q.includes('velocity')) {
    return `🚀 ${lines[1] || 'Speed data is loading...'}. The ISS orbits Earth approximately every 90 minutes!`;
  }
  if (q.includes('astronaut') || q.includes('people') || q.includes('crew') || q.includes('who')) {
    return `👨‍🚀 ${lines[2] || 'Astronaut data is loading...'}`;
  }
  if (q.includes('news') || q.includes('article') || q.includes('latest') || q.includes('headline')) {
    return `📰 ${lines.slice(3).join('\n') || 'News data is loading...'}`;
  }
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return `👋 Hello! I'm your Space Intelligence Assistant. I can tell you about:\n• ISS current position and speed\n• Astronauts currently in space\n• Latest space news\n\nWhat would you like to know?`;
  }
  if (q.includes('help')) {
    return `🛸 I can help you with:\n• **ISS Position** — Where is the ISS right now?\n• **ISS Speed** — How fast is it moving?\n• **Astronauts** — Who is in space?\n• **News** — Latest space headlines\n\nJust ask me anything about the dashboard!`;
  }
  return `🛰️ I can only answer questions about the dashboard data. Here's a quick summary:\n\n${lines.slice(0, 3).join('\n')}\n\nTry asking about ISS position, speed, astronauts, or news!`;
}
