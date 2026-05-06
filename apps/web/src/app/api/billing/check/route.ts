import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { createCheckoutSession, PRICE_BUNDLE_CENTS, PRICE_REGENERATE_CENTS } from '@/lib/stripe';

// Called by the MCP server to enforce billing
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  const apiKey = authHeader?.replace('Bearer ', '');
  if (!apiKey) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const keyRecord = await prisma.mcpApiKey.findUnique({ where: { key: apiKey } });
  if (!keyRecord) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });

  const user = keyRecord.userId
    ? await prisma.user.findUnique({ where: { id: keyRecord.userId } })
    : null;

  const isReturning = !!(user?.stripeCustomerId);
  const amountCents = isReturning ? PRICE_REGENERATE_CENTS : PRICE_BUNDLE_CENTS;

  const generation = await prisma.generation.create({
    data: {
      userId: user?.id,
      type: 'BUNDLE',
      cvDataJson: {},
      htmlContent: '',
      theme: 'classic',
      amountCents,
    },
  });

  const stripeSession = await createCheckoutSession({
    email: keyRecord.email,
    generationId: generation.id,
    amountCents,
    isReturning,
  });

  return NextResponse.json({
    generationId: generation.id,
    checkoutUrl: stripeSession.url,
    amountCents,
  });
}
