import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutewebsite/database';
import { createSubscriptionCheckoutSession } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { downloadToken, plan } = await req.json() as {
      downloadToken: string;
      plan: 'BASIC' | 'DATABASE' | 'FULL';
    };

    if (!downloadToken) return NextResponse.json({ error: 'downloadToken required' }, { status: 400 });
    if (!plan) return NextResponse.json({ error: 'plan required' }, { status: 400 });

    const generation = await prisma.generation.findUnique({ where: { downloadToken } });
    if (!generation) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const user = generation.userId
      ? await prisma.user.findUnique({ where: { id: generation.userId } })
      : null;
    const email = user?.email ?? generation.anonymousEmail ?? undefined;
    const customerId = user?.stripeCustomerId ?? undefined;

    const session = await createSubscriptionCheckoutSession({
      email,
      customerId,
      plan,
      downloadToken,
    });

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('subscription checkout error', detail, err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
