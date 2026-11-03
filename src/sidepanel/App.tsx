/**
 * @file src/sidepanel/App.tsx
 * @description Root React component for the Side Panel.
 *
 * Layout:
 * ┌─────────────────────────────────┐
 * │  Header (logo + enable toggle)  │
 * ├─────────────────────────────────┤
 * │  Language Selector              │
 * ├─────────────────────────────────┤
 * │  Font Size Control              │
 * ├─────────────────────────────────┤
 * │  AI Tier Selector (Pro only)    │
 * ├─────────────────────────────────┤
 * │  Ad Container (free tier only)  │
 * ├─────────────────────────────────┤
 * │  Pro Upgrade CTA (free only)    │
 * └─────────────────────────────────┘
 */

import React from 'react';
import { useSettings } from './hooks/useSettings';
import { usePayment } from './hooks/usePayment';
import LanguageSelector from './components/LanguageSelector';
import FontSizeControl from './components/FontSizeControl';
import AiTierSelector from './components/AiTierSelector';
import AdContainer from './components/AdContainer';
import ProUpgrade from './components/ProUpgrade';

export default function App() {
  const { settings, updateSetting, loading: settingsLoading } = useSettings();
  const { isPro, loading: paymentLoading } = usePayment();

  if (settingsLoading || paymentLoading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">🎬</span>
          <span className="logo-text">SubtitleAI Pro</span>
          {isPro && <span className="pro-badge">PRO</span>}
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => updateSetting('enabled', e.target.checked)}
          />
          <span className="toggle-slider" />
        </label>
      </header>

      <div className="app-content">
        {/* Language Selector */}
        <section className="section">
          <h3 className="section-title">Target Language</h3>
          <LanguageSelector
            value={settings.targetLanguage}
            onChange={(lang) => updateSetting('targetLanguage', lang)}
          />
        </section>

        {/* Font Size */}
        <section className="section">
          <h3 className="section-title">Subtitle Font Size</h3>
          <FontSizeControl
            value={settings.fontSize}
            onChange={(size) => updateSetting('fontSize', size)}
          />
        </section>

        {/* AI Tier (Pro only) */}
        {isPro && (
          <section className="section">
            <h3 className="section-title">AI Translation Quality</h3>
            <AiTierSelector
              value={settings.preferredTier}
              onChange={(tier) => updateSetting('preferredTier', tier)}
            />
          </section>
        )}

        {/* Ad Container (free tier only) */}
        {!isPro && <AdContainer />}

        {/* Pro Upgrade CTA (free tier only) */}
        {!isPro && <ProUpgrade />}
      </div>
    </div>
  );
}

