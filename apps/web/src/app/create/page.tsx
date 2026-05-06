'use client';
import { useState, useRef, useEffect } from 'react';
import { ThemeName } from '@tenminutecv/cv-engine';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const THEMES: { name: ThemeName; label: string; color: string }[] = [
  { name: 'classic', label: 'Classic Red', color: '#b43232' },
  { name: 'navy', label: 'Navy', color: '#1a3a5c' },
  { name: 'emerald', label: 'Emerald', color: '#1a5c3a' },
  { name: 'slate', label: 'Slate', color: '#2c3e50' },
  { name: 'warm', label: 'Warm Brown', color: '#7b3f00' },
  { name: 'midnight', label: 'Midnight', color: '#1a1a2e' },
];

const WELCOME = `Hi! I'm here to build your CV. No forms, no templates — just tell me about yourself.

Start anywhere: who you are, what you do, where you've worked. The more you share, the better. I'll ask follow-up questions to fill any gaps.`;

export default function CreatePage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: WELCOME },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<ThemeName>('classic');
  const [email, setEmail] = useState('');
  const [cvData, setCvData] = useState<object | null>(null);
  const [coverLetterData, setCoverLetterData] = useState<object | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      if (data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      }
      if (data.cvData) setCvData(data.cvData);
      if (data.coverLetterData) setCoverLetterData(data.coverLetterData);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  async function generateAndCheckout() {
    if (!cvData) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvData, coverLetterData, email: email || undefined, theme }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(`Error: ${data.error ?? 'Generation failed. Please try again.'}`);
        return;
      }
      if (data.checkoutUrl) {
        setCheckoutUrl(data.checkoutUrl);
        setPreviewHtml(data.previewHtml);
      }
    } catch (err) {
      alert('Network error. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  const selectedTheme = THEMES.find(t => t.name === theme)!;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-100 p-6 flex flex-col">
        <div className="font-light text-xl tracking-wide mb-8">
          TenMinuteCV<span style={{ color: selectedTheme.color }}>.</span>io
        </div>

        {/* Theme picker */}
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">Color Theme</p>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map(t => (
              <button
                key={t.name}
                onClick={() => setTheme(t.name)}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all ${theme === t.name ? 'border-gray-800' : 'border-transparent'}`}
                title={t.label}
              >
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: t.color }} />
                <span className="text-xs text-gray-500 leading-tight text-center">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Email */}
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Email (optional)</p>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
          />
          <p className="text-xs text-gray-400 mt-1">Re-generate for $0.50 instead of $5</p>
        </div>

        {/* Status */}
        <div className="mb-6 space-y-2">
          <div className={`text-xs flex items-center gap-2 ${cvData ? 'text-green-600' : 'text-gray-400'}`}>
            <span>{cvData ? '✓' : '○'}</span> CV data complete
          </div>
          <div className={`text-xs flex items-center gap-2 ${coverLetterData ? 'text-green-600' : 'text-gray-400'}`}>
            <span>{coverLetterData ? '✓' : '○'}</span> Cover letter ready
          </div>
        </div>

        {/* Generate button */}
        {cvData && !checkoutUrl && (
          <button
            onClick={generateAndCheckout}
            disabled={generating}
            style={{ backgroundColor: selectedTheme.color }}
            className="mt-auto text-white px-4 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {generating ? 'Generating...' : `Download — ${email ? '$5 / $0.50' : '$5'}`}
          </button>
        )}

        {checkoutUrl && (
          <a
            href={checkoutUrl}
            style={{ backgroundColor: selectedTheme.color }}
            className="mt-auto text-white px-4 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity text-center"
          >
            Pay & Download
          </a>
        )}
      </aside>

      {/* Preview panel */}
      {previewHtml && (
        <div className="w-[480px] bg-gray-100 border-l border-gray-200 flex flex-col">
          <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Preview <span className="text-xs text-gray-400 font-normal">(watermarked)</span></span>
            {checkoutUrl && (
              <a
                href={checkoutUrl}
                style={{ backgroundColor: selectedTheme.color }}
                className="text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Pay & Download →
              </a>
            )}
          </div>
          <iframe
            srcDoc={previewHtml}
            className="flex-1 w-full"
            style={{ border: 'none' }}
            title="CV Preview"
          />
        </div>
      )}

      {/* Chat */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-8 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="chat-bubble-ai">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-100 bg-white p-4">
          <div className="flex gap-3 max-w-3xl mx-auto">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Tell me about yourself..."
              rows={3}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-gray-400"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              style={{ backgroundColor: selectedTheme.color }}
              className="text-white px-5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 self-end py-3"
            >
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
