import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@tenminutecv/database';
import { createCheckoutSession } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { downloadToken } = await req.json() as { downloadToken: string };
    if (!downloadToken) return NextResponse.json({ error: 'downloadToken required' }, { status: 400 });

    const generation = await prisma.generation.findUnique({ where: { downloadToken } });
    if (!generation) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const email = generation.userId
      ? (await prisma.user.findUnique({ where: { id: generation.userId } }))?.email
      : generation.anonymousEmail ?? undefined;

    const session = await createCheckoutSession({
      email: email ?? undefined,
      downloadToken,
      amountCents: generation.amountCents ?? 500,
      isReturning: false,
    });

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('checkout error', detail, err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
