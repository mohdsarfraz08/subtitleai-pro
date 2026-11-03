/**
 * @file tests/content/scraper.test.ts
 * @description Unit tests for video platform detection and scraper initialization.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { detectPlatform, createScraper } from '../../src/content/scraper';

describe('Platform Detector & Scraper Factory', () => {
  const originalWindow = (globalThis as any).window;

  beforeEach(() => {
    (globalThis as any).window = {
      location: { hostname: 'localhost' },
    };
  });

  afterEach(() => {
    (globalThis as any).window = originalWindow;
  });

  it('detects YouTube from hostname', () => {
    (globalThis as any).window.location.hostname = 'www.youtube.com';
    expect(detectPlatform()).toBe('youtube');
  });

  it('detects Netflix from hostname', () => {
    (globalThis as any).window.location.hostname = 'www.netflix.com';
    expect(detectPlatform()).toBe('netflix');
  });

  it('falls back to generic for other video hostnames', () => {
    (globalThis as any).window.location.hostname = 'www.coursera.org';
    expect(detectPlatform()).toBe('generic');
  });

  it('creates scrapers conforming to SubtitleScraper interface', () => {
    const scraper = createScraper('generic');
    expect(typeof scraper.start).toBe('function');
    expect(typeof scraper.stop).toBe('function');
  });
});
