import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { htmlToPdf } from '@/lib/pdf';

export const maxDuration = 60;

export async function GET(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  const generation = await prisma.generation.findUnique({
    where: { downloadToken: params.token },
  });

  if (!generation || !generation.isPaid) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const file = req.nextUrl.searchParams.get('file') ?? 'cv-pdf';

  const stored = JSON.parse(generation.htmlContent) as {
    cvHtml?: string;
    clHtml?: string | null;
    // Legacy fields from old pre-generated format
    cvPdf?: string;
    clPdf?: string | null;
  };

  if (file === 'cv-pdf') {
    if (stored.cvPdf) {
      const buf = Buffer.from(stored.cvPdf, 'base64');
      return new NextResponse(buf, {
        headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="CV.pdf"' },
      });
    }
    if (stored.cvHtml) {
      const pdf = await htmlToPdf(stored.cvHtml);
      return new NextResponse(pdf, {
        headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="CV.pdf"' },
      });
    }
  }

  if (file === 'cv-html' && stored.cvHtml) {
    return new NextResponse(stored.cvHtml, {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Disposition': 'attachment; filename="CV.html"' },
    });
  }

  if (file === 'cl-pdf') {
    if (stored.clPdf) {
      const buf = Buffer.from(stored.clPdf, 'base64');
      return new NextResponse(buf, {
        headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="Cover_Letter.pdf"' },
      });
    }
    if (stored.clHtml) {
      const pdf = await htmlToPdf(stored.clHtml);
      return new NextResponse(pdf, {
        headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="Cover_Letter.pdf"' },
      });
    }
  }

  return NextResponse.json({ error: 'File not found' }, { status: 404 });
}
