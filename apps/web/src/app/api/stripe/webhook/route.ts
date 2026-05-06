import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@tenminutecv/database';
import { buildCVHtml, buildCoverLetterHtml, getTheme, CVData, CoverLetterData, ThemeName } from '@tenminutecv/cv-engine';
import { htmlToPdf } from '@/lib/pdf';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return NextResponse.json({ error: 'Webhook signature invalid' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as unknown as { metadata: { generationId: string }; customer: string; payment_intent: string };
    const { generationId } = session.metadata;

    const generation = await prisma.generation.findUnique({ where: { id: generationId } });
    if (!generation) return NextResponse.json({ received: true });

    const { cvData, coverLetterData } = generation.cvDataJson as { cvData: CVData; coverLetterData?: CoverLetterData };
    const theme = getTheme(generation.theme as ThemeName);

    // Generate final (unwatermarked) PDFs
    const cvHtml = buildCVHtml(cvData, theme, false);
    const cvPdf = await htmlToPdf(cvHtml);

    let clPdf: Buffer | null = null;
    if (coverLetterData) {
      const clHtml = buildCoverLetterHtml(coverLetterData, theme, false);
      clPdf = await htmlToPdf(clHtml);
    }

    // Update user stripe customer ID
    if (generation.userId && session.customer) {
      await prisma.user.update({
        where: { id: generation.userId },
        data: { stripeCustomerId: session.customer as string },
      });
    }

    // Mark generation as paid and store PDFs as base64 in htmlContent
    await prisma.generation.update({
      where: { id: generationId },
      data: {
        isPaid: true,
        stripePaymentId: session.payment_intent as string,
        htmlContent: JSON.stringify({
          cvHtml,
          cvPdf: cvPdf.toString('base64'),
          clPdf: clPdf?.toString('base64') ?? null,
        }),
      },
    });
  }

  return NextResponse.json({ received: true });
}
