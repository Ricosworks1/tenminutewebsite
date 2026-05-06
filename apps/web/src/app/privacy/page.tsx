import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 px-8 py-4 flex justify-between items-center">
        <Link href="/" className="font-light text-2xl tracking-wide">
          TenMinuteCV<span className="text-[#b43232]">.</span>
        </Link>
        <Link href="/create" className="bg-[#b43232] text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-[#9a2a2a] transition-colors">
          Build My CV
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-16">
        <h1 className="text-4xl font-light mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-400 mb-10">Effective date: 6 May 2026 · GDPR compliant · Governing law: Switzerland</p>

        <div className="prose prose-gray max-w-none text-sm leading-relaxed space-y-8">

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">1. Who We Are</h2>
            <p className="text-gray-600">
              TenMinuteCV operates the website at <strong>tenminutecv.company</strong>. For questions regarding your data, contact us at <a href="mailto:admin@shinrai.space" className="text-[#b43232] underline">admin@shinrai.space</a>. We are the data controller for the personal data described in this policy.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">2. What Data We Collect</h2>
            <p className="text-gray-600 mb-2">We collect only what is necessary to provide the Service:</p>
            <ul className="list-disc pl-5 text-gray-600 space-y-2">
              <li><strong>CV content</strong> — the professional information you share during the chat (name, work history, education, skills, etc.)</li>
              <li><strong>Email address</strong> (optional) — if you provide one, it is used exclusively to enable re-download and discounted re-generation for returning users</li>
              <li><strong>Payment data</strong> — processed entirely by Stripe; we never see or store your card details</li>
              <li><strong>Technical data</strong> — standard server logs (IP address, browser type) retained for security purposes only</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">3. Why We Save Your Information</h2>
            <p className="text-gray-600">
              For your convenience, we store your CV data and generated documents so that you can re-download them at any time using your unique download link, and so that returning users with an email address benefit from the reduced $0.50 re-generation price. <strong>We do not use your data for marketing, profiling, or any purpose beyond operating the Service.</strong> Your information is never sold or shared with third parties except as described in Section 5.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">4. Legal Basis (GDPR)</h2>
            <p className="text-gray-600">
              Processing is based on <strong>contract performance</strong> (Article 6(1)(b) GDPR) — we need your data to deliver the Service you paid for — and on our <strong>legitimate interests</strong> (Article 6(1)(f) GDPR) in maintaining service security and preventing fraud.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">5. Third-Party Services</h2>
            <p className="text-gray-600 mb-2">We use the following sub-processors, each operating under their own privacy policies:</p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1">
              <li><strong>Stripe</strong> — payment processing</li>
              <li><strong>Vercel</strong> — website hosting</li>
              <li><strong>Railway</strong> — database hosting</li>
              <li><strong>Anthropic</strong> — AI language model used to assist in generating your CV content</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">6. Data Retention</h2>
            <p className="text-gray-600">
              Your generated documents and associated CV data are retained as long as your download link is active, to allow re-downloads. You may request deletion at any time and we will remove your data within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">7. Your Rights</h2>
            <p className="text-gray-600 mb-2">Under GDPR and Swiss data protection law, you have the right to:</p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1">
              <li>Access the personal data we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data ("right to be forgotten")</li>
              <li>Object to or restrict processing</li>
              <li>Lodge a complaint with the relevant supervisory authority</li>
            </ul>
            <p className="text-gray-600 mt-3">
              To exercise any of these rights, email us at <a href="mailto:admin@shinrai.space" className="text-[#b43232] underline">admin@shinrai.space</a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">8. Cookies</h2>
            <p className="text-gray-600">
              We do not use tracking or advertising cookies. The Service may use essential session cookies required for it to function.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">9. Changes to This Policy</h2>
            <p className="text-gray-600">
              We may update this Privacy Policy from time to time. The effective date at the top will reflect the latest revision. We encourage you to review this page periodically.
            </p>
          </section>

        </div>
      </div>

      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400 space-x-4">
        <span>TenMinuteCV</span>
        <Link href="/terms" className="hover:text-gray-600">Terms</Link>
        <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
      </footer>
    </main>
  );
}
