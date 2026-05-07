import Link from 'next/link';

const WEBSITE_TYPES = [
  { icon: '🏠', label: 'Landing Page' },
  { icon: '🎨', label: 'Portfolio' },
  { icon: '🏪', label: 'Small Business' },
  { icon: '🍽️', label: 'Restaurant' },
  { icon: '🛒', label: 'E-commerce' },
  { icon: '✍️', label: 'Blog' },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-sm px-8 py-4 flex justify-between items-center">
        <span className="font-light text-2xl tracking-wide">10MinuteWebsite<span className="text-blue-600">.</span></span>
        <Link href="/create" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
          Build your website →
        </Link>
      </nav>

      <section className="max-w-4xl mx-auto px-8 pt-24 pb-20 text-center">
        <div className="inline-block bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 tracking-wide uppercase">
          Powered by Claude AI
        </div>
        <h1 className="text-5xl font-light tracking-tight text-gray-900 mb-6">
          Your website,<br />
          <span className="font-semibold">built in 10 minutes.</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Describe your business. AI builds the site. Pay once. Done.
        </p>
        <div className="flex gap-4 justify-center mb-4 flex-wrap">
          <Link href="/create" className="bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100">
            Build my website →
          </Link>
          <a href="#example" className="border border-gray-200 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors">
            See an example
          </a>
        </div>
        <p className="text-sm text-gray-400">From $25 · No subscription required to start</p>
      </section>

      <section id="example" className="max-w-4xl mx-auto px-8 pb-20">
        <p className="text-xs text-gray-400 uppercase tracking-widest text-center mb-6">Example output — "Bloom Café"</p>
        <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-xl relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <span className="text-7xl font-bold text-black opacity-[0.03] rotate-[-35deg] whitespace-nowrap tracking-widest">PREVIEW</span>
          </div>
          <div className="bg-white">
            <div className="bg-gradient-to-r from-amber-800 to-amber-600 p-10 text-white text-center">
              <div className="text-3xl font-semibold tracking-wide mb-2">Bloom Café</div>
              <div className="text-sm opacity-80">Fresh · Local · Handcrafted</div>
              <div className="mt-4 text-xs opacity-70">123 Main Street, Geneva · Mon–Sat 7am–6pm</div>
            </div>
            <div className="p-8">
              <p className="text-center text-gray-600 text-sm leading-relaxed max-w-lg mx-auto mb-6">
                A cozy corner café where every cup tells a story. We source our beans from ethical farms across three continents, roasted fresh every Monday.
              </p>
              <div className="grid grid-cols-3 gap-4 text-center">
                {['Espresso', 'Pour Over', 'Cold Brew'].map(item => (
                  <div key={item} className="border border-amber-100 rounded-xl p-4">
                    <div className="text-xs font-semibold text-amber-800 uppercase tracking-widest">{item}</div>
                    <div className="text-xs text-gray-500 mt-1">From CHF 4.50</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20 px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-light text-center mb-12">How it works</h2>
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { step: '1', title: 'Tell us about your business', body: 'Chat with our AI. Describe what you do, who you serve, and what makes you different.' },
              { step: '2', title: 'AI builds your site', body: 'Claude generates a complete, styled HTML website tailored to your business in seconds.' },
              { step: '3', title: 'Download or go live', body: 'Pay $25, download your site as HTML + ZIP. Add hosting if you want it live.' },
            ].map(({ step, title, body }) => (
              <div key={step}>
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold mx-auto mb-4">{step}</div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-light text-center mb-4">What kind of site?</h2>
          <p className="text-center text-gray-500 mb-10">We build all types of business websites.</p>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
            {WEBSITE_TYPES.map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:bg-blue-50 transition-colors cursor-default">
                <span className="text-2xl">{icon}</span>
                <span className="text-xs text-gray-600 font-medium text-center">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="bg-gray-50 py-20 px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-light mb-4">Simple pricing</h2>
          <p className="text-gray-500 mb-12">Start with a one-time download. Add hosting when you're ready.</p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="bg-white border-2 border-blue-600 rounded-2xl p-8 relative shadow-lg shadow-blue-50">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-semibold">Start here</div>
              <div className="text-4xl font-light mb-1">$25</div>
              <div className="text-xs text-gray-400 mb-4">one-time</div>
              <div className="font-semibold mb-4 text-gray-800">Get your site</div>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Full HTML website</li>
                <li>✓ ZIP download</li>
                <li>✓ 6 design themes</li>
                <li>✓ No subscription needed</li>
              </ul>
              <Link href="/create" className="mt-6 block w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors text-center">
                Build now →
              </Link>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <div className="text-4xl font-light mb-1">$99</div>
              <div className="text-xs text-gray-400 mb-4">/month</div>
              <div className="font-semibold mb-4 text-gray-800">Basic Hosting</div>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Your site stays live</li>
                <li>✓ Custom domain support</li>
                <li>✓ SSL certificate</li>
                <li>✓ Monthly updates</li>
              </ul>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <div className="text-4xl font-light mb-1">$129</div>
              <div className="text-xs text-gray-400 mb-4">.99/month</div>
              <div className="font-semibold mb-4 text-gray-800">+ Database</div>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Everything in Basic</li>
                <li>✓ Database management</li>
                <li>✓ Contact forms stored</li>
                <li>✓ User data handling</li>
              </ul>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <div className="text-4xl font-light mb-1">$169</div>
              <div className="text-xs text-gray-400 mb-4">.99/month</div>
              <div className="font-semibold mb-4 text-gray-800">Full Service</div>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Everything in Database</li>
                <li>✓ Content updates</li>
                <li>✓ Priority support</li>
                <li>✓ Everything managed</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400 space-x-4">
        <span>© 2026 10MinuteWebsite. Powered by Claude AI.</span>
        <Link href="/terms" className="hover:text-gray-600">Terms</Link>
        <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
      </footer>
    </main>
  );
}
