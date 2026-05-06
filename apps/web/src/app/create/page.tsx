'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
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

const WELCOME = `Hi! I'm here to build your CV in minutes. No forms — just tell me about yourself.

Start anywhere: your name, what you do, where you've worked. I'll ask follow-up questions to fill the gaps.`;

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
  const [downloadToken, setDownloadToken] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isComplete = !!cvData;
  const isPreviewed = !!previewHtml;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage() {
    if (!input.trim() || loading || isComplete) return;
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

  async function generatePreview() {
    if (!cvData || generating) return;
    setGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvData, coverLetterData, email: email || undefined, theme }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenerateError(data.error ?? 'Generation failed. Please try again.');
        return;
      }
      setPreviewHtml(data.previewHtml);
      setDownloadToken(data.downloadToken);
    } catch {
      setGenerateError('Network error. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  async function goToCheckout() {
    if (!downloadToken || checkingOut) return;
    setCheckingOut(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ downloadToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? 'Checkout failed. Please try again.');
        return;
      }
      if (data.checkoutUrl) {
        setCheckoutUrl(data.checkoutUrl);
        window.location.href = data.checkoutUrl;
      }
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  }

  const accentColor = THEMES.find(t => t.name === theme)!.color;

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-gray-100">
          <span className="font-light text-lg tracking-wide">
            TenMinuteCV<span style={{ color: accentColor }}>.</span>
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Theme */}
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">Theme</p>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map(t => (
                <button
                  key={t.name}
                  onClick={() => setTheme(t.name)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all ${theme === t.name ? 'border-gray-800' : 'border-transparent hover:border-gray-200'}`}
                  title={t.label}
                >
                  <div className="w-5 h-5 rounded-full" style={{ backgroundColor: t.color }} />
                  <span className="text-[10px] text-gray-500 leading-tight text-center">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Email */}
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Your email</p>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@email.com"
              disabled={isPreviewed}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400 disabled:bg-gray-50 disabled:text-gray-400"
            />
            <p className="text-xs text-gray-400 mt-1.5 leading-snug">
              Re-generate later for <strong>$0.50</strong> instead of $5
            </p>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Progress</p>
            <div className={`text-xs flex items-center gap-2 ${isComplete ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] flex-shrink-0 ${isComplete ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}>
                {isComplete ? '✓' : ''}
              </span>
              CV data collected
            </div>
            <div className={`text-xs flex items-center gap-2 ${coverLetterData ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] flex-shrink-0 ${coverLetterData ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}>
                {coverLetterData ? '✓' : ''}
              </span>
              Cover letter ready
            </div>
            <div className={`text-xs flex items-center gap-2 ${isPreviewed ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] flex-shrink-0 ${isPreviewed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}>
                {isPreviewed ? '✓' : ''}
              </span>
              Preview generated
            </div>
          </div>
        </div>

        {/* Footer links */}
        <div className="px-5 pb-2 flex gap-3 justify-center">
          <Link href="/terms" className="text-[10px] text-gray-400 hover:text-gray-600">Terms</Link>
          <Link href="/privacy" className="text-[10px] text-gray-400 hover:text-gray-600">Privacy</Link>
        </div>

        {/* Bottom CTA */}
        <div className="p-5 border-t border-gray-100">
          {!isComplete && (
            <p className="text-xs text-gray-400 text-center leading-snug">
              Keep chatting — I'll let you know when your CV is ready.
            </p>
          )}

          {isComplete && !isPreviewed && (
            <div className="space-y-2">
              <button
                onClick={generatePreview}
                disabled={generating}
                style={{ backgroundColor: accentColor }}
                className="w-full text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Building preview…
                  </>
                ) : (
                  '👁 Preview my CV — free'
                )}
              </button>
              {generateError && (
                <p className="text-xs text-red-500 text-center">{generateError}</p>
              )}
            </div>
          )}

          {isPreviewed && (
            <button
              onClick={goToCheckout}
              disabled={checkingOut}
              style={{ backgroundColor: accentColor }}
              className="w-full text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {checkingOut ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Opening checkout…</>
              ) : 'Pay $5 — Download PDF'}
            </button>
          )}
        </div>
      </aside>

      {/* ── Chat ── */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                <div className="text-sm prose prose-sm max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="chat-bubble-ai">
                <div className="flex gap-1 py-1">
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {/* CV Ready banner */}
          {isComplete && !isPreviewed && (
            <div className="flex justify-center">
              <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-4 text-center max-w-sm">
                <p className="text-sm font-semibold text-green-800 mb-1">🎉 Your CV is ready!</p>
                <p className="text-xs text-green-600">Click <strong>Preview my CV</strong> in the sidebar to see it — free, no payment yet.</p>
              </div>
            </div>
          )}

          {isPreviewed && (
            <div className="flex justify-center">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 text-center max-w-sm">
                <p className="text-sm font-semibold text-blue-800 mb-1">Looking good! 👉</p>
                <p className="text-xs text-blue-600">Check the preview panel. When you're happy, click <strong>Pay $5 — Download PDF</strong>.</p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-100 bg-white p-4">
          {isComplete ? (
            <div className="max-w-3xl mx-auto flex items-center gap-3">
              <div className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-400 bg-gray-50">
                CV complete — see sidebar to preview ✓
              </div>
            </div>
          ) : (
            <div className="flex gap-3 max-w-3xl mx-auto">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Tell me about yourself…"
                rows={2}
                className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-gray-400"
              />
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                style={{ backgroundColor: accentColor }}
                className="text-white px-5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 self-end py-3"
              >
                Send
              </button>
            </div>
          )}
        </div>
      </main>

      {/* ── Preview panel ── */}
      {previewHtml && (
        <div className="w-[440px] flex-shrink-0 bg-white border-l border-gray-200 flex flex-col">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
            <div>
              <span className="text-sm font-medium text-gray-800">Preview</span>
              <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">watermarked</span>
            </div>
            <button
              onClick={goToCheckout}
              disabled={checkingOut}
              style={{ backgroundColor: accentColor }}
              className="text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {checkingOut ? 'Opening…' : 'Pay $5 →'}
            </button>
          </div>
          <iframe
            srcDoc={previewHtml}
            className="flex-1 w-full"
            style={{ border: 'none' }}
            title="CV Preview"
          />
        </div>
      )}

    </div>
  );
}
