/**
 * @file src/sidepanel/components/AiTierSelector.tsx
 * @description AI tier selection for Pro subscribers.
 */

import React from 'react';
import type { TranslationTier } from '../../shared/types';

interface Props {
  value: TranslationTier;
  onChange: (tier: TranslationTier) => void;
}

const TIERS = [
  {
    id: 2 as TranslationTier,
    name: 'Gemini Flash',
    description: 'Fast, contextual translation. Best for most videos.',
  },
  {
    id: 3 as TranslationTier,
    name: 'Gemini Pro',
    description: 'Maximum accuracy. Best for technical or complex content.',
  },
];

export default function AiTierSelector({ value, onChange }: Props) {
  return (
    <div className="tier-selector">
      {TIERS.map((tier) => (
        <button
          key={tier.id}
          className={`tier-btn ${value === tier.id ? 'active' : ''}`}
          onClick={() => onChange(tier.id)}
        >
          <span className="tier-name">{tier.name}</span>
          <span className="tier-desc">{tier.description}</span>
        </button>
      ))}
    </div>
  );
}

