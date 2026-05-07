import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutewebsite/database';
import { generateWebsiteHtml, ThemeName, WebsiteData } from '@tenminutewebsite/website-engine';
import { PRICE_SETUP_CENTS } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { websiteData, email, theme } = await req.json() as {
      websiteData: WebsiteData;
      email?: string;
      theme: ThemeName;
    };

    if (!websiteData) return NextResponse.json({ error: 'websiteData required' }, { status: 400 });

    const themeName: ThemeName = theme ?? websiteData.theme ?? 'minimal';

    // Build watermarked HTML preview
    const previewHtml = generateWebsiteHtml({ ...websiteData, theme: themeName }, true);

    const amountCents = PRICE_SETUP_CENTS;

    let user = email ? await prisma.user.findUnique({ where: { email } }) : null;

    if (email && !user) {
      user = await prisma.user.create({ data: { email } });
    }

    const generation = await prisma.generation.create({
      data: {
        userId: user?.id,
        anonymousEmail: !user && email ? email : undefined,
        websiteDataJson: websiteData as object,
        htmlContent: previewHtml,
        theme: themeName,
        websiteType: websiteData.websiteType,
        amountCents,
      },
    });

    return NextResponse.json({
      generationId: generation.id,
      downloadToken: generation.downloadToken,
      previewHtml,
      amountCents,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('generate error', err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
