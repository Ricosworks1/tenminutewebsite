import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { buildCVHtml, buildCoverLetterHtml, getTheme, ThemeName } from '@tenminutecv/cv-engine';
import { PRICE_BUNDLE_CENTS, PRICE_REGENERATE_CENTS } from '@/lib/stripe';
import { toCVData, toCoverLetterData } from '@/lib/cv-mapper';

export async function POST(req: NextRequest) {
  try {
    const { cvData: rawCvData, coverLetterData: rawCl, email, theme } = await req.json() as {
      cvData: Record<string, unknown>;
      coverLetterData?: Record<string, unknown>;
      email?: string;
      theme: ThemeName;
    };

    if (!rawCvData) return NextResponse.json({ error: 'cvData required' }, { status: 400 });

    const themeName: ThemeName = theme ?? 'classic';
    const resolvedTheme = getTheme(themeName);
    const cvData = toCVData(rawCvData, themeName);
    const coverLetterData = rawCl ? toCoverLetterData(rawCl, rawCvData, themeName) : undefined;

    // Build watermarked HTML preview
    const cvHtml = buildCVHtml(cvData, resolvedTheme, true);
    const clHtml = coverLetterData ? buildCoverLetterHtml(coverLetterData, resolvedTheme, true) : null;

    // Determine pricing
    let user = email ? await prisma.user.findUnique({ where: { email } }) : null;
    const isReturning = !!user?.stripeCustomerId;
    const amountCents = isReturning ? PRICE_REGENERATE_CENTS : PRICE_BUNDLE_CENTS;

    if (email && !user) {
      user = await prisma.user.create({ data: { email } });
    }

    // Store generation record (unpaid) — Stripe checkout created separately on demand
    const generation = await prisma.generation.create({
      data: {
        userId: user?.id,
        anonymousEmail: !user && email ? email : undefined,
        type: coverLetterData ? 'BUNDLE' : 'RESUME',
        cvDataJson: { cvData: rawCvData, coverLetterData: rawCl } as object,
        htmlContent: cvHtml,
        theme: themeName,
        amountCents,
      },
    });

    return NextResponse.json({
      generationId: generation.id,
      downloadToken: generation.downloadToken,
      previewHtml: cvHtml,
      previewCoverLetterHtml: clHtml,
      amountCents,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('generate error', err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
