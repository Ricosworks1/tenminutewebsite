import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { buildCVHtml, buildCoverLetterHtml, getTheme, CVData, CoverLetterData, ThemeName } from '@tenminutecv/cv-engine';
import { createCheckoutSession, PRICE_BUNDLE_CENTS, PRICE_REGENERATE_CENTS } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { cvData, coverLetterData, email, theme } = await req.json() as {
      cvData: CVData;
      coverLetterData?: CoverLetterData;
      email?: string;
      theme: ThemeName;
    };

    if (!cvData) return NextResponse.json({ error: 'cvData required' }, { status: 400 });

    const resolvedTheme = getTheme(theme ?? 'classic');

    // Build watermarked HTML preview
    const cvHtml = buildCVHtml(cvData, resolvedTheme, true);
    const clHtml = coverLetterData ? buildCoverLetterHtml(coverLetterData, resolvedTheme, true) : null;

    // Determine pricing
    let user = email ? await prisma.user.findUnique({ where: { email } }) : null;
    const isReturning = !!user?.stripeCustomerId;
    const amountCents = isReturning ? PRICE_REGENERATE_CENTS : PRICE_BUNDLE_CENTS;

    // Create or find user
    if (email && !user) {
      user = await prisma.user.create({ data: { email } });
    }

    // Store generation record (unpaid)
    const generation = await prisma.generation.create({
      data: {
        userId: user?.id,
        anonymousEmail: !user && email ? email : undefined,
        type: coverLetterData ? 'BUNDLE' : 'RESUME',
        cvDataJson: { cvData, coverLetterData } as object,
        htmlContent: cvHtml,
        theme: theme ?? 'classic',
        amountCents,
      },
    });

    // Create Stripe checkout session (success URL uses downloadToken, not id)
    const stripeSession = await createCheckoutSession({
      email: email ?? undefined,
      downloadToken: generation.downloadToken,
      amountCents,
      isReturning,
    });

    return NextResponse.json({
      generationId: generation.id,
      checkoutUrl: stripeSession.url,
      previewHtml: cvHtml,
      previewCoverLetterHtml: clHtml,
      amountCents,
    });
  } catch (err) {
    console.error('generate error', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
