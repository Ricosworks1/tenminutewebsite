'use client';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

export default function DownloadPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const sessionId = searchParams.get('session_id');

  const [state, setState] = useState<'loading' | 'ready' | 'notfound'>('loading');
  const [hasCoverLetter, setHasCoverLetter] = useState(false);
  const [attempts, setAttempts] = useState(0);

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
        const data = await res.json() as { ready: boolean; hasCoverLetter: boolean };
        if (data.ready) {
          if (!cancelled) {
            setHasCoverLetter(data.hasCoverLetter);
            setState('ready');
          }
          return;
        }
        // Not ready yet — retry up to 15 times (30s)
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

  const base = `/api/download/${token}`;

  if (state === 'loading') {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
          <div className="flex justify-center mb-4">
            <span className="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin" />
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
            <a href="/create" className="underline">start over</a>.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h1 className="text-2xl font-semibold mb-2">Your CV is ready</h1>
        <p className="text-gray-500 text-sm mb-8">Download your files below. These links are permanent.</p>

        <div className="space-y-3">
          <a
            href={`${base}?file=cv-pdf`}
            className="block w-full bg-[#b43232] text-white py-3 rounded-xl font-semibold hover:bg-[#9a2a2a] transition-colors"
          >
            Download CV (PDF)
          </a>
          <a
            href={`${base}?file=cv-html`}
            className="block w-full border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            Download CV (HTML)
          </a>
          {hasCoverLetter && (
            <a
              href={`${base}?file=cl-pdf`}
              className="block w-full bg-gray-800 text-white py-3 rounded-xl font-semibold hover:bg-gray-700 transition-colors"
            >
              Download Cover Letter (PDF)
            </a>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Bookmark this page to re-download anytime.
        </p>
      </div>
    </main>
  );
}
