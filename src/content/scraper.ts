/**
 * @file src/content/scraper.ts
 * @description Platform detector and scraper factory.
 *
 * Detects the current video platform from the hostname and returns
 * the appropriate scraper implementation. Falls back to the generic
 * HTML5 TextTrack scraper for unknown platforms.
 */

import { createYouTubeScraper } from './platforms/youtube';
import { createNetflixScraper } from './platforms/netflix';
import { createGenericScraper } from './platforms/generic';
import type { SubtitleScraper } from './platforms/youtube';

export type Platform = 'youtube' | 'netflix' | 'generic';

export function detectPlatform(): Platform {
  const host = window.location.hostname;
  if (host.includes('youtube.com')) return 'youtube';
  if (host.includes('netflix.com')) return 'netflix';
  return 'generic';
}

export function createScraper(platform: Platform): SubtitleScraper {
  switch (platform) {
    case 'youtube':
      return createYouTubeScraper();
    case 'netflix':
      return createNetflixScraper();
    default:
      return createGenericScraper();
  }
}

