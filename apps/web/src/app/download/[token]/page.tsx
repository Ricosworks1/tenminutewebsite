import { prisma } from '@tenminutecv/database';
import { notFound } from 'next/navigation';

export default async function DownloadPage({ params }: { params: { token: string } }) {
  const generation = await prisma.generation.findUnique({
    where: { downloadToken: params.token },
  });

  if (!generation || !generation.isPaid) return notFound();

  const { cvHtml, cvPdf, clPdf } = JSON.parse(generation.htmlContent) as {
    cvHtml: string;
    cvPdf: string;
    clPdf: string | null;
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h1 className="text-2xl font-semibold mb-2">Your CV is ready</h1>
        <p className="text-gray-500 text-sm mb-8">Download your files below. These links are permanent.</p>

        <div className="space-y-3">
          <a
            href={`data:application/pdf;base64,${cvPdf}`}
            download="CV.pdf"
            className="block w-full bg-[#b43232] text-white py-3 rounded-xl font-semibold hover:bg-[#9a2a2a] transition-colors"
          >
            Download CV (PDF)
          </a>
          <a
            href={`data:text/html;charset=utf-8,${encodeURIComponent(cvHtml)}`}
            download="CV.html"
            className="block w-full border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            Download CV (HTML)
          </a>
          {clPdf && (
            <a
              href={`data:application/pdf;base64,${clPdf}`}
              download="CoverLetter.pdf"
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
