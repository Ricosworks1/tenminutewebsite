import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutewebsite/database';
import { generateWebsiteHtml, ThemeName, WebsiteData } from '@tenminutewebsite/website-engine';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  const sessionId = req.nextUrl.searchParams.get('session_id');

  if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 });

  const generation = await prisma.generation.findUnique({ where: { downloadToken: token } });
  if (!generation) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (generation.isPaid) {
    return NextResponse.json({ ready: true });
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
          const websiteData = generation.websiteDataJson as WebsiteData;
          const themeName = (generation.theme ?? websiteData.theme ?? 'minimal') as ThemeName;

          const finalHtml = generateWebsiteHtml({ ...websiteData, theme: themeName }, false);

          await prisma.generation.update({
            where: { downloadToken: token },
            data: {
              isPaid: true,
              stripePaymentId: session.payment_intent ?? null,
              htmlContent: finalHtml,
            },
          });

          return NextResponse.json({ ready: true });
        }
      }
    }
  }

  return NextResponse.json({ ready: false });
}
