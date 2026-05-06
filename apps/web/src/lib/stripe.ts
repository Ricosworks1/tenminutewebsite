import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export const PRICE_BUNDLE_CENTS = parseInt(process.env.PRICE_BUNDLE_CENTS ?? '500');
export const PRICE_REGENERATE_CENTS = parseInt(process.env.PRICE_REGENERATE_CENTS ?? '50');

export async function createCheckoutSession({
  email,
  downloadToken,
  amountCents,
  isReturning,
}: {
  email?: string;
  downloadToken: string;
  amountCents: number;
  isReturning: boolean;
}) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://tenminutecv.company').trim();
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY not set');

  const productName = isReturning ? 'TenMinuteCV — New Generation' : 'TenMinuteCV — Full Package';
  const productDesc = isReturning
    ? 'New CV + cover letter generation'
    : 'CV + cover letter (PDF, lifetime access)';

  const params = new URLSearchParams({
    'payment_method_types[0]': 'card',
    mode: 'payment',
    customer_creation: 'always',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(amountCents),
    'line_items[0][price_data][product_data][name]': productName,
    'line_items[0][price_data][product_data][description]': productDesc,
    'metadata[downloadToken]': downloadToken,
    success_url: `${appUrl}/download/${downloadToken}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/create?cancelled=1`,
  });
  if (email) params.set('customer_email', email);

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!res.ok) {
    const err = await res.json() as { error?: { message?: string } };
    throw new Error(err?.error?.message ?? `Stripe error ${res.status}`);
  }

  return res.json() as Promise<{ url: string; id: string }>;
}
