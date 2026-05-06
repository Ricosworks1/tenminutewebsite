import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { buildCVHtml, buildCoverLetterHtml, getTheme, CVData, CoverLetterData, ThemeName } from '@tenminutecv/cv-engine';
import { createCheckoutSession, PRICE_BUNDLE_CENTS, PRICE_REGENERATE_CENTS } from '@/lib/stripe';

// Claude outputs a simple flat JSON; this maps it to the CVData structure the template expects
function toCVData(raw: Record<string, unknown>, themeName: ThemeName): CVData {
  const exp = (raw.experience as Record<string, unknown>[] | undefined) ?? [];
  const edu = (raw.education as Record<string, unknown>[] | undefined) ?? [];
  const langs = (raw.languages as unknown[] | undefined) ?? [];
  const skills = (raw.skills as string[] | undefined) ?? [];

  return {
    personal: {
      fullName: String(raw.name ?? ''),
      title: String(raw.title ?? ''),
      location: raw.location ? [String(raw.location)] : [],
      email: String(raw.email ?? ''),
      phone: raw.phone ? String(raw.phone) : undefined,
    },
    summary: String(raw.summary ?? ''),
    summaryBullets: skills,
    experience: exp.map(e => ({
      company: String(e.company ?? ''),
      location: String(e.location ?? ''),
      role: String(e.role ?? ''),
      startDate: String(e.start ?? e.startDate ?? ''),
      endDate: String(e.end ?? e.endDate ?? 'Present'),
      bullets: (e.bullets as string[] | undefined) ?? [],
    })),
    education: edu.map(e => ({
      institution: String(e.institution ?? ''),
      location: String(e.location ?? ''),
      degree: String(e.degree ?? ''),
      startDate: String(e.startDate ?? ''),
      endDate: String(e.year ?? e.endDate ?? ''),
      bullets: [],
    })),
    languages: langs.map(l =>
      typeof l === 'string'
        ? { language: l, level: 'Professional' as const }
        : { language: String((l as Record<string,unknown>).language ?? l), level: ((l as Record<string,unknown>).level ?? 'Professional') as 'Native' | 'Professional' | 'Basic' }
    ),
    theme: themeName,
  };
}

function toCoverLetterData(raw: Record<string, unknown>, cvRaw: Record<string, unknown>, themeName: ThemeName): CoverLetterData {
  return {
    personal: {
      fullName: String(cvRaw.name ?? ''),
      title: String(cvRaw.title ?? ''),
      location: cvRaw.location ? [String(cvRaw.location)] : [],
      email: String(cvRaw.email ?? ''),
      phone: cvRaw.phone ? String(cvRaw.phone) : undefined,
    },
    recipientName: String(raw.recipientName ?? ''),
    companyName: raw.targetCompany ? String(raw.targetCompany) : undefined,
    jobTitle: String(raw.targetRole ?? ''),
    jobDescription: '',
    paragraphs: (raw.highlights as string[] | undefined)?.map(h => h) ?? [],
    theme: themeName,
  };
}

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
    const cvData: CVData = toCVData(rawCvData, themeName);
    const coverLetterData: CoverLetterData | undefined = rawCl ? toCoverLetterData(rawCl, rawCvData, themeName) : undefined;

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
    const detail = err instanceof Error ? err.message : String(err);
    console.error('generate error', err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
