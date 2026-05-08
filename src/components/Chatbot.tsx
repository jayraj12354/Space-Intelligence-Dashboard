import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Trash2, Bot, User, Minimize2 } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { useChatbot } from '../hooks/useChatbot';

export default function Chatbot() {
  const { messages, isChatOpen, toggleChat, clearMessages } = useStore();
  const { sendMessage, isTyping } = useChatbot();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isChatOpen) inputRef.current?.focus();
  }, [isChatOpen]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;
    setInput('');
    sendMessage(text);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleChat}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center shadow-neon-blue cursor-pointer"
          >
            <MessageCircle size={22} className="text-white" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-neon-green rounded-full animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] h-[520px] flex flex-col glass-strong overflow-hidden shadow-2xl"
            style={{ borderRadius: '20px' }}
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-neon-blue/10 to-neon-purple/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Space AI Assistant</h4>
                  <p className="text-[9px] text-neon-green flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-neon-green inline-block animate-pulse" />
                    Online — Dashboard Context Only
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={clearMessages} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400 transition-colors" title="Clear chat">
                  <Trash2 size={13} />
                </button>
                <button onClick={toggleChat} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors" title="Close">
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 && (
                <div className="text-center py-8 space-y-3">
                  <div className="text-3xl">🛰️</div>
                  <p className="text-xs text-gray-400">Ask me about ISS position, speed, astronauts, or news!</p>
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {['Where is the ISS?', 'How fast is it?', 'Who is in space?', 'Latest news?'].map(q => (
                      <button
                        key={q}
                        onClick={() => { setInput(q); }}
                        className="text-[10px] px-2.5 py-1 rounded-lg bg-white/5 text-gray-400 hover:text-neon-blue hover:bg-neon-blue/10 transition-all border border-white/5 hover:border-neon-blue/30"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center shrink-0 mt-0.5">
                      <Bot size={12} className="text-white" />
                    </div>
                  )}
                  <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 text-white rounded-br-md border border-neon-blue/20'
                      : 'bg-white/5 text-gray-200 rounded-bl-md border border-white/5'
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User size={12} className="text-gray-300" />
                    </div>
                  )}
                </motion.div>
              ))}
              {isTyping && (
                <div className="flex gap-2 items-start">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center shrink-0">
                    <Bot size={12} className="text-white" />
                  </div>
                  <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-bl-md border border-white/5">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-neon-blue typing-dot" />
                      <div className="w-1.5 h-1.5 rounded-full bg-neon-purple typing-dot" />
                      <div className="w-1.5 h-1.5 rounded-full bg-neon-green typing-dot" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/10">
              <div className="flex gap-2 items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about the dashboard..."
                  className="flex-1 bg-white/5 text-xs text-white placeholder-gray-500 px-3 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-neon-blue/40 transition-colors"
                  disabled={isTyping}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-9 h-9 rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple flex items-center justify-center disabled:opacity-30 hover:shadow-neon-blue transition-shadow"
                >
                  <Send size={14} className="text-white" />
                </button>
              </div>
              <p className="text-[8px] text-gray-600 mt-1.5 text-center">Powered by Mistral-7B • Dashboard context only</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
