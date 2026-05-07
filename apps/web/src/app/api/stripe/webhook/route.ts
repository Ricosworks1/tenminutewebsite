import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@tenminutewebsite/database';
import { generateWebsiteHtml, ThemeName, WebsiteData } from '@tenminutewebsite/website-engine';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: 'Webhook signature invalid' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as {
      mode: string;
      metadata: { downloadToken: string; plan?: string };
      customer?: string;
      payment_intent?: string;
      subscription?: string;
    };

    const { downloadToken, plan } = session.metadata;

    if (session.mode === 'payment') {
      const generation = await prisma.generation.findUnique({ where: { downloadToken } });
      if (!generation) return NextResponse.json({ received: true });

      const websiteData = generation.websiteDataJson as WebsiteData;
      const themeName = (generation.theme ?? websiteData.theme ?? 'minimal') as ThemeName;

      const finalHtml = generateWebsiteHtml({ ...websiteData, theme: themeName }, false);

      if (generation.userId && session.customer) {
        await prisma.user.update({
          where: { id: generation.userId },
          data: { stripeCustomerId: session.customer },
        });
      }

      await prisma.generation.update({
        where: { downloadToken },
        data: {
          isPaid: true,
          stripePaymentId: session.payment_intent ?? null,
          htmlContent: finalHtml,
        },
      });
    }

    if (session.mode === 'subscription' && session.subscription) {
      const generation = await prisma.generation.findUnique({ where: { downloadToken } });

      const userId = generation?.userId ?? null;
      const stripeSubscriptionId = session.subscription;
      const planName = (plan ?? 'BASIC') as 'BASIC' | 'DATABASE' | 'FULL';

      await prisma.subscription.create({
        data: {
          userId,
          stripeSubscriptionId,
          plan: planName,
          status: 'active',
          stripeCustomerId: session.customer ?? null,
        },
      });
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as { id: string };
    await prisma.subscription.updateMany({
      where: { stripeSubscriptionId: sub.id },
      data: { status: 'canceled' },
    });
  }

  if (event.type === 'customer.subscription.updated') {
    const sub = event.data.object as {
      id: string;
      status: string;
      current_period_end: number;
    };
    await prisma.subscription.updateMany({
      where: { stripeSubscriptionId: sub.id },
      data: {
        status: sub.status,
        currentPeriodEnd: new Date(sub.current_period_end * 1000),
      },
    });
  }

  return NextResponse.json({ received: true });
}
