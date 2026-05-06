import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { buildCVHtml, buildCoverLetterHtml, getTheme, ThemeName } from '@tenminutecv/cv-engine';
import { toCVData, toCoverLetterData } from '@/lib/cv-mapper';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  const sessionId = req.nextUrl.searchParams.get('session_id');

  if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 });

  const generation = await prisma.generation.findUnique({ where: { downloadToken: token } });
  if (!generation) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (generation.isPaid) {
    const stored = JSON.parse(generation.htmlContent) as { clHtml?: string | null };
    return NextResponse.json({ ready: true, hasCoverLetter: !!stored.clHtml });
  }

  // Not paid in DB — verify directly with Stripe if we have a session ID
  if (sessionId) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (key) {
      const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (res.ok) {
        const session = await res.json() as {
          payment_status: string;
          metadata?: { downloadToken?: string };
          customer?: string;
          payment_intent?: string;
        };

        if (session.payment_status === 'paid' && session.metadata?.downloadToken === token) {
          // Payment confirmed — rebuild HTML and mark paid (webhook may have failed/delayed)
          const { cvData: rawCvData, coverLetterData: rawCl } = generation.cvDataJson as {
            cvData: Record<string, unknown>;
            coverLetterData?: Record<string, unknown>;
          };
          const themeName = generation.theme as ThemeName;
          const theme = getTheme(themeName);

          const cvData = toCVData(rawCvData, themeName);
          const clData = rawCl ? toCoverLetterData(rawCl, rawCvData, themeName) : undefined;
          const cvHtml = buildCVHtml(cvData, theme, false);
          const clHtml = clData ? buildCoverLetterHtml(clData, theme, false) : null;

          await prisma.generation.update({
            where: { downloadToken: token },
            data: {
              isPaid: true,
              stripePaymentId: session.payment_intent ?? null,
              htmlContent: JSON.stringify({ cvHtml, clHtml }),
            },
          });

          return NextResponse.json({ ready: true, hasCoverLetter: !!clHtml });
        }
      }
    }
  }

  return NextResponse.json({ ready: false, hasCoverLetter: false });
}
