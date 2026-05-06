import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';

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

  const { cvHtml, cvPdf, clPdf } = JSON.parse(generation.htmlContent) as {
    cvHtml: string;
    cvPdf: string;
    clPdf: string | null;
  };

  if (file === 'cv-pdf' && cvPdf) {
    const buf = Buffer.from(cvPdf, 'base64');
    return new NextResponse(buf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="CV.pdf"',
        'Content-Length': String(buf.length),
      },
    });
  }

  if (file === 'cv-html' && cvHtml) {
    return new NextResponse(cvHtml, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': 'attachment; filename="CV.html"',
      },
    });
  }

  if (file === 'cl-pdf' && clPdf) {
    const buf = Buffer.from(clPdf, 'base64');
    return new NextResponse(buf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Cover_Letter.pdf"',
        'Content-Length': String(buf.length),
      },
    });
  }

  return NextResponse.json({ error: 'File not found' }, { status: 404 });
}
