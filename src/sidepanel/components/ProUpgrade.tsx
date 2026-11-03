/**
 * @file src/sidepanel/components/ProUpgrade.tsx
 * @description Pro subscription upgrade CTA using ExtensionPay.
 *
 * ExtensionPay handles the entire payment flow:
 * 1. User clicks "Upgrade to Pro"
 * 2. ExtensionPay opens a hosted payment page (Stripe-powered)
 * 3. On success, ExtensionPay updates the user's paid status
 * 4. Our usePayment hook reflects the change on next check
 */

import React from 'react';

export default function ProUpgrade() {
  function handleUpgrade() {
    chrome.runtime.sendMessage({ action: 'OPEN_PAYMENT_PAGE' });
  }

  return (
    <div className="pro-upgrade">
      <div className="pro-header">
        <span className="pro-icon">⚡</span>
        <h3 className="pro-title">Upgrade to Pro</h3>
      </div>
      <ul className="pro-features">
        <li>✓ Remove all ads</li>
        <li>✓ Gemini Flash — contextual AI translation</li>
        <li>✓ Gemini Pro — maximum accuracy</li>
        <li>✓ Higher rate limits</li>
      </ul>
      <div className="pro-price">
        <span className="price">$2.99</span>
        <span className="period">/month</span>
      </div>
      <button className="btn-upgrade" onClick={handleUpgrade}>
        Upgrade to Pro →
      </button>
      <p className="pro-note">Powered by ExtensionPay (Stripe)</p>
    </div>
  );
}

