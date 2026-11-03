/**
 * @file src/background/payment.ts
 * @description Pro subscription status manager using ExtensionPay.
 *
 * ExtensionPay is a Stripe wrapper specifically designed for browser extensions.
 * It handles:
 * - Subscription creation and management
 * - Payment UI (hosted by ExtensionPay, not inline)
 * - License verification via their API
 *
 * Setup: https://extensionpay.com
 * 1. Create an account and register your extension
 * 2. Set VITE_EXTENSIONPAY_KEY in your .env file
 * 3. The free trial + payment page is hosted by ExtensionPay
 *
 * This module caches the Pro status in memory for the session to
 * avoid repeated network checks on every translation request.
 */

// ExtensionPay is loaded as a UMD/ESM module via the extpay npm package
import ExtPay from 'extpay';

const extpay = ExtPay(import.meta.env.VITE_EXTENSIONPAY_KEY ?? 'subtitleai-pro');

/** In-memory cache to avoid repeated API calls within the same session */
let cachedProStatus: boolean | null = null;

/**
 * Initialize ExtensionPay listeners. Must be called once in background/index.ts
 */
export function initPayment(): void {
  extpay.startBackground();
}

/**
 * Check if the current user has an active Pro subscription.
 * Caches the result in memory for the browser session.
 */
export async function checkProStatus(): Promise<boolean> {
  if (cachedProStatus !== null) return cachedProStatus;

  try {
    const user = await extpay.getUser();
    cachedProStatus = user.paid;
    return cachedProStatus;
  } catch (err) {
    console.error('[SubtitleAI] Failed to check Pro status:', err);
    return false;
  }
}

/** Invalidate the in-memory Pro status cache (e.g. after payment) */
export function invalidateProCache(): void {
  cachedProStatus = null;
}

/** Open the ExtensionPay payment page */
export function openPaymentPage(): void {
  extpay.openPaymentPage();
}

