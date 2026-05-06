import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@tenminutecv/database';
import { buildCVHtml, buildCoverLetterHtml, getTheme, ThemeName } from '@tenminutecv/cv-engine';
import { toCVData, toCoverLetterData } from '@/lib/cv-mapper';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: 'Webhook signature invalid' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as {
      metadata: { downloadToken: string };
      customer?: string;
      payment_intent?: string;
    };
    const { downloadToken } = session.metadata;

    const generation = await prisma.generation.findUnique({ where: { downloadToken } });
    if (!generation) return NextResponse.json({ received: true });

    const { cvData: rawCvData, coverLetterData: rawCl } = generation.cvDataJson as {
      cvData: Record<string, unknown>;
      coverLetterData?: Record<string, unknown>;
    };
    const themeName = generation.theme as ThemeName;
    const theme = getTheme(themeName);

    const cvData = toCVData(rawCvData, themeName);
    const clData = rawCl ? toCoverLetterData(rawCl, rawCvData, themeName) : undefined;

    // Build unwatermarked HTML — fast, no Puppeteer
    const cvHtml = buildCVHtml(cvData, theme, false);
    const clHtml = clData ? buildCoverLetterHtml(clData, theme, false) : null;

    if (generation.userId && session.customer) {
      await prisma.user.update({
        where: { id: generation.userId },
        data: { stripeCustomerId: session.customer },
      });
    }

    await prisma.generation.update({
      where: { downloadToken },
      data: {
        isPaid: true,
        stripePaymentId: session.payment_intent ?? null,
        htmlContent: JSON.stringify({ cvHtml, clHtml }),
      },
    });
  }

  return NextResponse.json({ received: true });
}
