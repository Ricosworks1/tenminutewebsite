import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { createCheckoutSession } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { downloadToken } = await req.json() as { downloadToken: string };
    if (!downloadToken) return NextResponse.json({ error: 'downloadToken required' }, { status: 400 });

    const generation = await prisma.generation.findUnique({ where: { downloadToken } });
    if (!generation) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const user = generation.userId
      ? await prisma.user.findUnique({ where: { id: generation.userId } })
      : null;
    const email = user?.email ?? generation.anonymousEmail ?? undefined;
    const isReturning = !!user?.stripeCustomerId;

    const session = await createCheckoutSession({
      email,
      downloadToken,
      amountCents: generation.amountCents ?? 500,
      isReturning,
    });

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('checkout error', detail, err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
