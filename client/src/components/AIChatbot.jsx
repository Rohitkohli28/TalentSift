import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  HiOutlineChat,
  HiOutlineX,
  HiOutlinePaperAirplane,
  HiOutlineSparkles,
  HiOutlineLightBulb,
  HiOutlineTrash,
} from 'react-icons/hi';
import ReactMarkdown from 'react-markdown';

// Quick actions based on role
const quickActionsHR = [
  { text: 'Top candidates', icon: '🏆' },
  { text: 'Shortlist recommendations', icon: '📋' },
  { text: 'Explain ranking', icon: '📊' },
  { text: 'Export data', icon: '📥' },
];

const quickActionsCandidate = [
  { text: 'Improve my resume', icon: '📝' },
  { text: 'Why is my ATS score low?', icon: '🔍' },
  { text: 'Suggest skills to learn', icon: '💡' },
  { text: 'Track my applications', icon: '📋' },
];

/**
 * Floating AI Chatbot widget — bottom-right corner.
 * Premium glassmorphism design with vibrant gradient accents.
 */
const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const { user, isHR } = useAuth();
  const navigate = useNavigate();

  const quickActions = isHR ? quickActionsHR : quickActionsCandidate;

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Add welcome message on first open
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        role: 'ai',
        text: isHR
          ? 'Hello! 👋 I\'m your TalentSift HR Assistant. I can help you find top candidates, explain rankings, and make smarter hiring decisions.'
          : 'Hello! 👋 I\'m your TalentSift AI Assistant. I can help you improve your resume, understand your ATS score, and suggest skills to learn.',
        time: new Date(),
      }]);
    }
  }, [isOpen]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMsg = { role: 'user', text: text.trim(), time: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const { data } = await api.post('/ai/chat', { message: text });

      // Small delay for natural feel
      await new Promise((r) => setTimeout(r, 500 + Math.random() * 500));

      const aiMsg = {
        role: 'ai',
        text: data.response,
        actions: data.actions || [],
        time: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Sorry, something went wrong. Please try again.', time: new Date() },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleAction = (action) => {
    if (action.type === 'link') {
      navigate(action.url);
      setIsOpen(false);
    }
  };

  const clearChat = async () => {
    try {
      await api.post('/ai/chat/clear');
      setMessages([{
        role: 'ai',
        text: isHR
          ? 'Chat history cleared. How can I help you today?'
          : 'Chat history cleared. What would you like to know?',
        time: new Date(),
      }]);
    } catch (error) {
      console.error('Failed to clear chat');
    }
  };

  // Don't render if not logged in
  if (!user) return null;

  return (
    <>
      {/* Floating trigger button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl
              flex items-center justify-center transition-shadow"
            style={{
              background: 'linear-gradient(135deg, #7F56D9, #3B82F6)',
              boxShadow: '0 4px 24px rgba(127, 86, 217, 0.35), 0 0 60px rgba(127, 86, 217, 0.1)',
            }}
          >
            <HiOutlineSparkles className="w-6 h-6 text-white" />
            {/* Pulse indicator */}
            <span
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse border-2"
              style={{ background: '#34D399', borderColor: '#0B0F1A' }}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-3rem)] h-[560px] max-h-[calc(100vh-3rem)]
              flex flex-col rounded-2xl overflow-hidden border border-white/10"
            style={{
              background: 'rgba(18, 24, 38, 0.95)',
              backdropFilter: 'blur(24px)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5), 0 0 40px rgba(127, 86, 217, 0.08)',
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]"
              style={{ background: 'linear-gradient(135deg, rgba(127, 86, 217, 0.08), rgba(59, 130, 246, 0.06))' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #7F56D9, #3B82F6)' }}
                >
                  <HiOutlineSparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-heading font-bold text-white text-sm">AI Assistant</p>
                  <p className="text-xs flex items-center gap-1" style={{ color: '#34D399' }}>
                    <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: '#34D399' }} />
                    Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="Clear Chat History"
                  className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors"
                  style={{ color: '#6B7280' }}
                >
                  <HiOutlineTrash className="w-4 h-4 hover:text-red-400" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors"
                  style={{ color: '#6B7280' }}
                >
                  <HiOutlineX className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                    <div
                      className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                      style={
                        msg.role === 'user'
                          ? {
                              background: 'linear-gradient(135deg, #7F56D9, #3B82F6)',
                              color: '#FFFFFF',
                              borderBottomRightRadius: '0.375rem',
                            }
                          : {
                              background: 'rgba(255, 255, 255, 0.04)',
                              color: '#E2E8F0',
                              border: '1px solid rgba(255, 255, 255, 0.06)',
                              borderBottomLeftRadius: '0.375rem',
                            }
                      }
                    >
                      {msg.role === 'user' ? (
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      ) : (
                        <div className="prose prose-invert max-w-none text-sm leading-relaxed
                          prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-ul:pl-4 prose-li:my-0
                          prose-strong:text-white prose-strong:font-semibold">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    {msg.actions?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {msg.actions.map((action, k) => (
                          <button
                            key={k}
                            onClick={() => handleAction(action)}
                            className="text-xs px-3 py-1.5 rounded-lg border transition-colors"
                            style={{
                              background: 'rgba(127, 86, 217, 0.1)',
                              color: '#B692F6',
                              borderColor: 'rgba(127, 86, 217, 0.2)',
                            }}
                          >
                            {action.text} →
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="text-[10px] mt-1.5 px-1" style={{ color: '#4B5563' }}>
                      {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {typing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl w-fit border"
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderColor: 'rgba(255, 255, 255, 0.06)',
                    borderBottomLeftRadius: '0.375rem',
                  }}
                >
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#B692F6', animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#60A5FA', animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#F472B6', animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs" style={{ color: '#6B7280' }}>AI is thinking...</span>
                </motion.div>
              )}
            </div>

            {/* Quick Actions (shown when no messages from user yet) */}
            {messages.filter((m) => m.role === 'user').length === 0 && (
              <div className="px-4 pb-2">
                <p className="text-xs mb-2 flex items-center gap-1" style={{ color: '#6B7280' }}>
                  <HiOutlineLightBulb className="w-3.5 h-3.5" /> Quick Actions
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((qa) => (
                    <button
                      key={qa.text}
                      onClick={() => sendMessage(qa.text)}
                      className="text-xs text-left px-3 py-2 rounded-xl border transition-colors flex items-center gap-2"
                      style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(255, 255, 255, 0.06)',
                        color: '#A1A1AA',
                      }}
                    >
                      <span>{qa.icon}</span>
                      {qa.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="px-4 py-3 border-t border-white/[0.06]"
              style={{ background: 'rgba(18, 24, 38, 0.5)' }}
            >
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  disabled={typing}
                  className="flex-1 rounded-xl px-4 py-2.5 text-sm text-white border transition-all disabled:opacity-50"
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderColor: 'rgba(255, 255, 255, 0.06)',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'rgba(127, 86, 217, 0.4)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.06)'}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  className="p-2.5 rounded-xl text-white disabled:opacity-30 transition-colors"
                  style={{ background: 'linear-gradient(135deg, #7F56D9, #3B82F6)' }}
                >
                  <HiOutlinePaperAirplane className="w-4 h-4 rotate-90" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
