/**
 * @file src/sidepanel/components/AdContainer.tsx
 * @description Ad container for the free tier.
 *
 * Renders display ads inside our own Side Panel UI.
 * This is NEVER injected into any third-party web page, ensuring
 * 100% compliance with Chrome Web Store Ad Injection policies.
 *
 * Policy note: Ads are shown only in our own extension UI surface.
 * They MUST NOT appear in the video overlay or on host pages.
 */

import React from 'react';

export default function AdContainer() {
  return (
    <div className="ad-container">
      <p className="ad-label">Advertisement</p>
      <div
        className="ad-unit"
        id="extads-unit-1"
        data-extads-unit="your-ad-unit-id"
      >
        {/* ExtAds SDK targets this element by ID. Replace data-extads-unit
            with your actual unit ID from https://extads.io */}
        <div className="ad-placeholder">
          <span>Ad Unit Placeholder</span>
          <span className="ad-note">Configure ExtAds SDK to enable</span>
        </div>
      </div>
    </div>
  );
}

