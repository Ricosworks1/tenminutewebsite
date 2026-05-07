import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export const PRICE_SETUP_CENTS = parseInt(process.env.PRICE_SETUP_CENTS ?? '2500');

export const SUBSCRIPTION_PRICES = {
  BASIC: process.env.STRIPE_PRICE_BASIC ?? 'price_1TUOeXCyjWmqWYHu2LQOm7JS',
  DATABASE: process.env.STRIPE_PRICE_DATABASE ?? 'price_1TUOeXCyjWmqWYHuZN6smul9',
  FULL: process.env.STRIPE_PRICE_FULL ?? 'price_1TUOeYCyjWmqWYHuriYv8Gf5',
} as const;

export const SUBSCRIPTION_LABELS = {
  BASIC: { name: 'Basic Hosting', price: '$99/mo', desc: 'Website hosted and maintained' },
  DATABASE: { name: 'Website + Database', price: '$129.99/mo', desc: 'Website with database management' },
  FULL: { name: 'Full Service', price: '$169.99/mo', desc: 'Full service website with all features' },
} as const;

export async function createSetupCheckoutSession({
  email,
  downloadToken,
  plan,
}: {
  email?: string;
  downloadToken: string;
  plan?: 'BASIC' | 'DATABASE' | 'FULL';
}) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://10minutewebsite.company').trim();
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY not set');

  const params = new URLSearchParams({
    'payment_method_types[0]': 'card',
    mode: 'payment',
    customer_creation: 'always',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(PRICE_SETUP_CENTS),
    'line_items[0][price_data][product_data][name]': '10MinuteWebsite — Website Creation',
    'line_items[0][price_data][product_data][description]': 'AI-generated website (HTML, ZIP, GitHub)',
    'metadata[downloadToken]': downloadToken,
    'metadata[plan]': plan ?? '',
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

export async function createSubscriptionCheckoutSession({
  email,
  customerId,
  plan,
  downloadToken,
}: {
  email?: string;
  customerId?: string;
  plan: 'BASIC' | 'DATABASE' | 'FULL';
  downloadToken: string;
}) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://10minutewebsite.company').trim();
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY not set');

  const priceId = SUBSCRIPTION_PRICES[plan];
  const params = new URLSearchParams({
    'payment_method_types[0]': 'card',
    mode: 'subscription',
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    'metadata[downloadToken]': downloadToken,
    'metadata[plan]': plan,
    success_url: `${appUrl}/download/${downloadToken}?subscribed=1`,
    cancel_url: `${appUrl}/download/${downloadToken}`,
  });
  if (customerId) {
    params.set('customer', customerId);
  } else if (email) {
    params.set('customer_email', email);
  }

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
