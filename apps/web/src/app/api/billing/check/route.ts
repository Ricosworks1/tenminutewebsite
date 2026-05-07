import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutewebsite/database';
import { createSetupCheckoutSession, PRICE_SETUP_CENTS } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  const apiKey = authHeader?.replace('Bearer ', '');
  if (!apiKey) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const keyRecord = await prisma.mcpApiKey.findUnique({ where: { key: apiKey } });
  if (!keyRecord) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });

  const user = keyRecord.userId
    ? await prisma.user.findUnique({ where: { id: keyRecord.userId } })
    : null;

  const generation = await prisma.generation.create({
    data: {
      userId: user?.id,
      anonymousEmail: keyRecord.email,
      websiteDataJson: {},
      htmlContent: '',
      theme: 'minimal',
      amountCents: PRICE_SETUP_CENTS,
    },
  });

  const stripeSession = await createSetupCheckoutSession({
    email: keyRecord.email,
    downloadToken: generation.downloadToken,
  });

  return NextResponse.json({
    generationId: generation.id,
    checkoutUrl: stripeSession.url,
    amountCents: PRICE_SETUP_CENTS,
  });
}
