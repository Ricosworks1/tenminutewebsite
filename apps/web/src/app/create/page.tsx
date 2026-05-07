'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Message } from '@/lib/claude';

type ThemeName = 'minimal' | 'bold' | 'elegant' | 'tech' | 'warm' | 'dark';

const THEMES: { name: ThemeName; label: string; color: string }[] = [
  { name: 'minimal', label: 'Minimal', color: '#6b7280' },
  { name: 'bold', label: 'Bold', color: '#dc2626' },
  { name: 'elegant', label: 'Elegant', color: '#1e3a5f' },
  { name: 'tech', label: 'Tech', color: '#0891b2' },
  { name: 'warm', label: 'Warm', color: '#d97706' },
  { name: 'dark', label: 'Dark', color: '#6d28d9' },
];

const WELCOME = `Hi! I'm here to build your website in minutes. No templates, no drag-and-drop — just tell me about your business.

What kind of site do you need, and what does your business do?`;

export default function CreatePage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: WELCOME },
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [theme, setTheme] = useState<ThemeName>('minimal');
  const [email, setEmail] = useState('');
  const [websiteData, setWebsiteData] = useState<object | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [downloadToken, setDownloadToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [showPay, setShowPay] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isComplete = !!websiteData;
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
      if (data.websiteData) setWebsiteData(data.websiteData);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  async function generatePreview() {
    if (!websiteData || isGenerating) return;
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteData, email: email || undefined, theme }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenerateError(data.error ?? 'Generation failed. Please try again.');
        return;
      }
      setPreviewHtml(data.previewHtml);
      setDownloadToken(data.downloadToken);
      setShowPay(true);
    } catch {
      setGenerateError('Network error. Please try again.');
    } finally {
      setIsGenerating(false);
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

      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-gray-100">
          <Link href="/" className="font-light text-lg tracking-wide">
            10MinuteWebsite<span style={{ color: accentColor }}>.</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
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
              Optional — to receive your download link
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Progress</p>
            <div className={`text-xs flex items-center gap-2 ${isComplete ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] flex-shrink-0 ${isComplete ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}>
                {isComplete ? '✓' : ''}
              </span>
              Website info collected
            </div>
            <div className={`text-xs flex items-center gap-2 ${isPreviewed ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] flex-shrink-0 ${isPreviewed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}>
                {isPreviewed ? '✓' : ''}
              </span>
              Preview generated
            </div>
            <div className={`text-xs flex items-center gap-2 text-gray-400`}>
              <span className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center text-[10px] flex-shrink-0" />
              Payment & download
            </div>
          </div>
        </div>

        <div className="px-5 pb-2 flex gap-3 justify-center">
          <Link href="/terms" className="text-[10px] text-gray-400 hover:text-gray-600">Terms</Link>
          <Link href="/privacy" className="text-[10px] text-gray-400 hover:text-gray-600">Privacy</Link>
        </div>

        <div className="p-5 border-t border-gray-100">
          {!isComplete && (
            <p className="text-xs text-gray-400 text-center leading-snug">
              Keep chatting — I'll let you know when your site is ready to preview.
            </p>
          )}

          {isComplete && !isPreviewed && (
            <div className="space-y-2">
              <button
                onClick={generatePreview}
                disabled={isGenerating}
                style={{ backgroundColor: accentColor }}
                className="w-full text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Building preview…
                  </>
                ) : (
                  'Preview my site — free'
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
              ) : 'Pay $25 — Download site'}
            </button>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={msg.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] ml-auto' : 'chat-bubble-ai'}>
                <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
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

          {isComplete && !isPreviewed && (
            <div className="flex justify-center">
              <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-4 text-center max-w-sm">
                <p className="text-sm font-semibold text-green-800 mb-1">Your site is ready to preview!</p>
                <p className="text-xs text-green-600">Click <strong>Preview my site</strong> in the sidebar to see it — free, no payment yet.</p>
              </div>
            </div>
          )}

          {isPreviewed && (
            <div className="flex justify-center">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 text-center max-w-sm">
                <p className="text-sm font-semibold text-blue-800 mb-1">Looking good!</p>
                <p className="text-xs text-blue-600">Check the preview panel. When you're happy, click <strong>Pay $25 — Download site</strong>.</p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-gray-100 bg-white p-4">
          {isComplete ? (
            <div className="max-w-3xl mx-auto flex items-center gap-3">
              <div className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-400 bg-gray-50">
                Website info collected — see sidebar to preview ✓
              </div>
            </div>
          ) : (
            <div className="flex gap-3 max-w-3xl mx-auto">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Describe your business…"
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

      {previewHtml && (
        <div className="w-[480px] flex-shrink-0 bg-white border-l border-gray-200 flex flex-col">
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
              {checkingOut ? 'Opening…' : 'Pay $25 →'}
            </button>
          </div>
          <iframe
            srcDoc={previewHtml}
            className="flex-1 w-full"
            style={{ border: 'none' }}
            title="Website Preview"
          />
        </div>
      )}

    </div>
  );
}
