import Link from 'next/link';

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 px-8 py-4 flex justify-between items-center">
        <Link href="/" className="font-light text-2xl tracking-wide">
          10MinuteWebsite<span className="text-blue-600">.</span>
        </Link>
        <Link href="/create" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
          Build your website →
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-16">
        <h1 className="text-4xl font-light mb-2">Terms of Service</h1>
        <p className="text-sm text-gray-400 mb-10">Effective date: 6 May 2026 · Governing law: Switzerland</p>

        <div className="prose prose-gray max-w-none text-sm leading-relaxed space-y-8">

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">1. Acceptance of Terms</h2>
            <p className="text-gray-600">
              By accessing or using <strong>10minutewebsite.company</strong> (the "Service"), and in particular by completing a payment, you confirm that you have read, understood, and explicitly agree to be bound by these Terms of Service and our <Link href="/privacy" className="text-blue-600 underline">Privacy Policy</Link>. If you do not agree, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">2. Service Description</h2>
            <p className="text-gray-600">
              10MinuteWebsite is an AI-assisted website generation service. You provide information about your business through a conversational interface; the Service generates a complete, styled website in HTML format available for immediate download or optional hosted deployment.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">3. Payment & No-Refund Policy</h2>
            <p className="text-gray-600 mb-2">
              The Service is offered on the following pricing basis:
            </p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1">
              <li><strong>$25.00 USD</strong> — One-time payment for HTML + ZIP download (lifetime access to your download link)</li>
              <li><strong>$99.00 USD/month</strong> — Basic Hosting subscription</li>
              <li><strong>$129.99 USD/month</strong> — Database + Hosting subscription</li>
              <li><strong>$169.99 USD/month</strong> — Full Service subscription</li>
            </ul>
            <p className="text-gray-600 mt-3">
              All payments are processed securely by Stripe. <strong>All sales are final. No refunds are provided</strong> once the website has been generated and made available for download. Monthly subscriptions may be cancelled at any time; cancellation takes effect at the end of the billing period. By completing payment you acknowledge this policy.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">4. Your Content</h2>
            <p className="text-gray-600">
              You retain full ownership of the information you provide and of the website files generated for you. By using the Service you grant 10MinuteWebsite a limited licence to process your content solely for the purpose of generating and delivering your website. We do not sell, share, or use your personal data for any purpose other than operating the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">5. Acceptable Use</h2>
            <p className="text-gray-600">
              You agree not to use the Service to generate websites containing illegal, harmful, or fraudulent content, to attempt to circumvent payment, or to reverse-engineer or scrape the Service. We reserve the right to terminate access for violations of these terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">6. Disclaimer of Warranties</h2>
            <p className="text-gray-600">
              The Service is provided "as is" without warranties of any kind. We do not guarantee specific outcomes from publishing your generated website. You are responsible for reviewing and verifying the accuracy of all generated content before publishing it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">7. Limitation of Liability</h2>
            <p className="text-gray-600">
              To the maximum extent permitted by Swiss law, 10MinuteWebsite's total liability for any claim arising out of or relating to the Service shall not exceed the amount you paid for the transaction giving rise to the claim.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">8. Changes to Terms</h2>
            <p className="text-gray-600">
              We may update these Terms at any time. The effective date at the top of this page will be updated accordingly. Continued use of the Service after changes constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">9. Governing Law</h2>
            <p className="text-gray-600">
              These Terms are governed by the laws of Switzerland. Any disputes shall be subject to the exclusive jurisdiction of the courts of Switzerland.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">10. Contact</h2>
            <p className="text-gray-600">
              For any questions regarding these Terms, please contact us at <a href="mailto:admin@shinrai.space" className="text-blue-600 underline">admin@shinrai.space</a>.
            </p>
          </section>

        </div>
      </div>

      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400 space-x-4">
        <span>© 2026 10MinuteWebsite.company</span>
        <Link href="/terms" className="hover:text-gray-600">Terms</Link>
        <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
      </footer>
    </main>
  );
}
