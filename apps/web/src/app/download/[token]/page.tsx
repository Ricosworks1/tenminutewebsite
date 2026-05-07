'use client';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';

const PLANS = [
  { name: 'Basic', price: '$99/mo', features: ['Site stays live', 'Custom domain', 'SSL certificate', 'Monthly updates'], plan: 'basic' },
  { name: 'Database', price: '$129.99/mo', features: ['Everything in Basic', 'Database management', 'Contact forms stored', 'User data handling'], plan: 'database' },
  { name: 'Full Service', price: '$169.99/mo', features: ['Everything in Database', 'Content updates', 'Priority support', 'Everything managed'], plan: 'full' },
];

export default function DownloadPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const sessionId = searchParams.get('session_id');

  const [state, setState] = useState<'loading' | 'ready' | 'notfound'>('loading');
  const [attempts, setAttempts] = useState(0);
  const [subscribing, setSubscribing] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const url = `/api/payment/status?token=${token}${sessionId ? `&session_id=${sessionId}` : ''}`;
        const res = await fetch(url);
        if (res.status === 404) {
          if (!cancelled) setState('notfound');
          return;
        }
        const data = await res.json() as { ready: boolean };
        if (data.ready) {
          if (!cancelled) setState('ready');
          return;
        }
        if (attempts < 15) {
          setTimeout(() => {
            if (!cancelled) setAttempts(a => a + 1);
          }, 2000);
        } else {
          if (!cancelled) setState('notfound');
        }
      } catch {
        if (attempts < 15) {
          setTimeout(() => {
            if (!cancelled) setAttempts(a => a + 1);
          }, 2000);
        }
      }
    }

    check();
    return () => { cancelled = true; };
  }, [token, sessionId, attempts]);

  async function subscribe(plan: string) {
    if (subscribing) return;
    setSubscribing(plan);
    try {
      const res = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, token }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        alert(data.error ?? 'Something went wrong. Please try again.');
      }
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setSubscribing(null);
    }
  }

  const base = `/api/download/${token}`;

  if (state === 'loading') {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
          <div className="flex justify-center mb-4">
            <span className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
          <h1 className="text-xl font-semibold mb-2">Confirming your payment…</h1>
          <p className="text-gray-500 text-sm">This usually takes just a second.</p>
        </div>
      </main>
    );
  }

  if (state === 'notfound') {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-semibold mb-2">Payment not found</h1>
          <p className="text-gray-500 text-sm mb-6">
            If you just paid, it may take a moment. Please check your email or{' '}
            <Link href="/create" className="underline">start over</Link>.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-16 px-8">
      <div className="max-w-2xl mx-auto space-y-8">

        <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
          <div className="text-4xl mb-4">🎉</div>
          <h1 className="text-2xl font-semibold mb-2">Your website is ready!</h1>
          <p className="text-gray-500 text-sm mb-8">Download your files below. These links are permanent — bookmark this page.</p>

          <div className="space-y-3">
            <a
              href={`${base}?file=html`}
              className="block w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
            >
              Download HTML
            </a>
            <a
              href={`${base}?file=zip`}
              className="block w-full border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Download ZIP
            </a>
            <Link
              href="/pricing"
              className="block w-full border border-blue-200 text-blue-600 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
            >
              Subscribe for hosting
            </Link>
            <Link
              href="/create"
              className="block w-full text-gray-400 py-2 text-sm hover:text-gray-600 transition-colors"
            >
              Build another website →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-2 text-center">Keep your site live</h2>
          <p className="text-sm text-gray-500 text-center mb-6">From $99/mo — we host, manage, and maintain it for you.</p>
          <div className="grid grid-cols-3 gap-4">
            {PLANS.map(({ name, price, features, plan }) => (
              <div key={plan} className="border border-gray-200 rounded-xl p-5 flex flex-col">
                <div className="font-semibold text-gray-800 mb-1">{name}</div>
                <div className="text-blue-600 font-semibold text-sm mb-3">{price}</div>
                <ul className="text-xs text-gray-500 space-y-1.5 flex-1 mb-4">
                  {features.map(f => (
                    <li key={f}>✓ {f}</li>
                  ))}
                </ul>
                <button
                  onClick={() => subscribe(plan)}
                  disabled={!!subscribing}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {subscribing === plan ? (
                    <><span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />Opening…</>
                  ) : 'Subscribe'}
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
