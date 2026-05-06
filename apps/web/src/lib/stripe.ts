import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export const PRICE_BUNDLE_CENTS = parseInt(process.env.PRICE_BUNDLE_CENTS ?? '500');
export const PRICE_REGENERATE_CENTS = parseInt(process.env.PRICE_REGENERATE_CENTS ?? '50');

export async function createCheckoutSession({
  email,
  generationId,
  amountCents,
  isReturning,
}: {
  email?: string;
  generationId: string;
  amountCents: number;
  isReturning: boolean;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: amountCents,
          product_data: {
            name: isReturning ? 'TenMinuteCV — New Generation' : 'TenMinuteCV — Full Package',
            description: isReturning
              ? 'New CV + cover letter generation'
              : 'CV + cover letter (resume + cover letter PDF, lifetime access)',
          },
        },
      },
    ],
    metadata: { generationId },
    success_url: `${appUrl}/download/${generationId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/create?cancelled=1`,
  });
  return session;
}
