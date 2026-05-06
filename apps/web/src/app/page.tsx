import Link from 'next/link';

const LOREM_BULLETS = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit — $2B+ in AUM managed across institutional clients.',
  'Grew revenue 10x year-over-year (Lorem → Lorem+); launched Lorem Wallet bootstrapping Lorem Network to 99% hashrate in 90 days.',
  'Designed investment methodologies as IC member; achieved 20x+ returns in selected VC projects including Lorem private sale.',
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-8 py-4 flex justify-between items-center">
        <span className="font-light text-2xl tracking-wide">TenMinuteCV<span className="text-[#b43232]">.</span></span>
        <Link href="/create" className="bg-[#b43232] text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-[#9a2a2a] transition-colors">
          Build My CV
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-8 pt-20 pb-16 text-center">
        <h1 className="text-5xl font-light tracking-tight text-gray-900 mb-6">
          A professional CV,<br />
          <span className="font-semibold">in 10 minutes.</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Just describe yourself. Our AI asks the right questions, writes the right words, and outputs a polished PDF — ready to send.
        </p>
        <div className="flex gap-4 justify-center mb-4">
          <Link href="/create" className="bg-[#b43232] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#9a2a2a] transition-colors shadow-lg shadow-red-100">
            Create my CV — $5
          </Link>
        </div>
        <p className="text-sm text-gray-400">CV + cover letter · PDF download · References page · Lifetime access</p>
      </section>

      {/* Demo CV preview */}
      <section className="max-w-4xl mx-auto px-8 pb-20">
        <p className="text-xs text-gray-400 uppercase tracking-widest text-center mb-6">Example output (names replaced with Lorem Ipsum)</p>
        <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-xl relative">
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <span className="text-7xl font-bold text-black opacity-[0.03] rotate-[-35deg] whitespace-nowrap tracking-widest">PREVIEW</span>
          </div>
          <div className="p-10 bg-white font-['Source_Sans_Pro']">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="text-3xl font-light tracking-widest mb-1">Lorem Ipsum Dolor</div>
              <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">Chief Growth Officer @ Lorem Corp</div>
              <div className="text-xs text-gray-500">Geneva / Berlin / Panama</div>
              <div className="text-xs text-blue-600 mt-1">WhatsApp: +41 XX XXX XX XX &nbsp;|&nbsp; lorem@ipsum.io &nbsp;|&nbsp; linkedin.com/in/loremipsum</div>
            </div>
            <div className="border-t-2 border-[#b43232] mb-4" />
            {/* Summary */}
            <div className="mb-4">
              <div className="text-sm font-semibold text-gray-800 border-b border-gray-200 pb-1 mb-2">Summary</div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, with over 20 years of relationship-driven experience spanning private banking, institutional digital asset brokerage, and venture — having raised well over $100M throughout a distinguished career.
              </p>
            </div>
            {/* Experience */}
            <div className="mb-4">
              <div className="text-sm font-semibold text-gray-800 border-b border-gray-200 pb-1 mb-2">Work Experience</div>
              <div className="mb-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-semibold">Lorem Corp — Agentic Infrastructure Platform</span>
                  <span className="text-xs text-[#b43232]">Berlin, Germany</span>
                </div>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-xs uppercase text-gray-500 tracking-wide">Chief Growth Officer</span>
                  <span className="text-xs italic text-[#b43232]">Nov. 2024 – Present</span>
                </div>
                <ul className="list-disc ml-4 text-xs text-gray-600 space-y-1">
                  {LOREM_BULLETS.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            </div>
            {/* Footer bar */}
            <div className="border-t border-gray-200 pt-2 flex justify-between text-xs text-gray-400 uppercase tracking-widest mt-6">
              <span>May 2026</span>
              <span>Lorem Ipsum Dolor · Résumé</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20 px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-light text-center mb-12">How it works</h2>
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { step: '1', title: 'Describe yourself', body: 'Tell us who you are in plain language. No templates, no forms.' },
              { step: '2', title: 'We ask, you answer', body: 'Our AI fills gaps with targeted questions until your CV is complete.' },
              { step: '3', title: 'Download & send', body: 'Pay $5, download your CV + cover letter as polished PDFs.' },
            ].map(({ step, title, body }) => (
              <div key={step}>
                <div className="w-10 h-10 rounded-full bg-[#b43232] text-white flex items-center justify-center font-semibold mx-auto mb-4">{step}</div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-light mb-4">Simple pricing</h2>
          <p className="text-gray-500 mb-10">No subscription. No account required.</p>
          <div className="grid grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-2xl p-8">
              <div className="text-4xl font-light mb-2">$5</div>
              <div className="font-semibold mb-4">One-time</div>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ CV + cover letter</li>
                <li>✓ PDF + HTML download</li>
                <li>✓ References page</li>
                <li>✓ 6 color themes</li>
              </ul>
            </div>
            <div className="border-2 border-[#b43232] rounded-2xl p-8 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#b43232] text-white text-xs px-3 py-1 rounded-full">With email</div>
              <div className="text-4xl font-light mb-2">$5 <span className="text-lg">+ $0.50</span></div>
              <div className="font-semibold mb-4">Lifetime access</div>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Everything in one-time</li>
                <li>✓ Re-generate anytime for $0.50</li>
                <li>✓ Magic link to re-download</li>
                <li>✓ Update your CV as you grow</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400 space-x-4">
        <span>TenMinuteCV · Built with care</span>
        <Link href="/terms" className="hover:text-gray-600">Terms</Link>
        <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
      </footer>
    </main>
  );
}
