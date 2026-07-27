import React, { useEffect, useRef, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const ChatWidget = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!open || loaded || !user) return;
    const loadHistory = async () => {
      try {
        const { data } = await api.get('/chat/history');
        setMessages(data.data);
      } finally {
        setLoaded(true);
      }
    };
    loadHistory();
  }, [open, loaded, user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  if (!user) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: text, _id: `local-${Date.now()}` }]);
    setSending(true);
    try {
      const { data } = await api.post('/chat', { message: text });
      setMessages((prev) => [...prev, data.reply]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err.response?.data?.message || 'Something went wrong reaching the assistant.',
          _id: `err-${Date.now()}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-[22rem] max-w-[90vw] h-[28rem] card-hairline rounded-card bg-surface flex flex-col overflow-hidden shadow-2xl">
          <div className="px-4 py-3 border-b border-paper/10 flex items-center justify-between">
            <div>
              <p className="ledger-index text-[10px] uppercase tracking-[0.3em]">Assistant</p>
              <p className="font-display text-sm">StartupHub AI</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-muted hover:text-paper text-sm">
              ✕
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
            {messages.length === 0 && (
              <p className="text-muted text-sm">
                Ask about sharpening your pitch, prepping a funding request, or navigating your job search.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m._id}
                className={`text-sm px-3 py-2 rounded-card max-w-[85%] whitespace-pre-line ${
                  m.role === 'user' ? 'self-end bg-gold text-ink' : 'self-start bg-ink card-hairline text-paper/90'
                }`}
              >
                {m.content}
              </div>
            ))}
            {sending && <div className="self-start text-muted text-sm px-3 py-2">Thinking…</div>}
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-paper/10 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the assistant…"
              className="flex-1 bg-ink card-hairline rounded-card px-3 py-2 text-sm outline-none focus:border-gold"
            />
            <button
              disabled={sending}
              className="px-4 py-2 rounded-card bg-gold text-ink text-sm font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-full bg-gold text-ink flex items-center justify-center shadow-xl hover:bg-gold2 transition-colors font-display text-xl"
        aria-label="Toggle AI assistant"
      >
        {open ? '✕' : '✦'}
      </button>
    </div>
  );
};

export default ChatWidget;
