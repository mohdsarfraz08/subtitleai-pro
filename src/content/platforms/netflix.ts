/**
 * @file src/content/platforms/netflix.ts
 * @description Netflix-specific subtitle scraper.
 *
 * Netflix renders subtitles inside:
 *   .player-timedtext-text-container  →  span elements
 *
 * The structure can change between Netflix UI versions, so we
 * also fall back to querying [data-uia="player-timedtext"] spans.
 */

import type { SubtitleScraper } from './youtube';

export function createNetflixScraper(): SubtitleScraper {
  let observer: MutationObserver | null = null;

  function findSubtitleContainer(): Element | null {
    return (
      document.querySelector('.player-timedtext') ??
      document.querySelector('[data-uia="player-timedtext"]') ??
      null
    );
  }

  return {
    start(onSubtitle: (text: string) => void) {
      const container = findSubtitleContainer();

      if (!container) {
        setTimeout(() => this.start(onSubtitle), 1500);
        return;
      }

      observer = new MutationObserver(() => {
        const spans = container.querySelectorAll('span');
        const text = Array.from(spans)
          .map((el) => el.textContent ?? '')
          .join(' ')
          .trim();

        if (text.length > 0) {
          onSubtitle(text);
        }
      });

      observer.observe(container, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    },

    stop() {
      observer?.disconnect();
      observer = null;
    },
  };
}

