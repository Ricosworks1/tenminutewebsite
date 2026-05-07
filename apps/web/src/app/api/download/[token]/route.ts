import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutewebsite/database';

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

  const file = req.nextUrl.searchParams.get('file') ?? 'html';

  // htmlContent is the raw HTML string after payment
  const html = generation.htmlContent;

  if (file === 'html' || file === 'zip') {
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': 'attachment; filename="website.html"',
      },
    });
  }

  return NextResponse.json({ error: 'File not found' }, { status: 404 });
}
