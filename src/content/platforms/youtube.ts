/**
 * @file src/content/platforms/youtube.ts
 * @description YouTube-specific subtitle scraper.
 *
 * YouTube renders subtitles/captions as text inside:
 *   .ytp-caption-segment  (individual text nodes within a caption line)
 *
 * We observe the parent `.caption-window` container for DOM mutations.
 * When caption segments change, we extract and emit the new text.
 */

export interface SubtitleScraper {
  /** Start observing DOM for subtitle changes */
  start(onSubtitle: (text: string) => void): void;
  /** Stop observing */
  stop(): void;
}

export function createYouTubeScraper(): SubtitleScraper {
  let observer: MutationObserver | null = null;

  return {
    start(onSubtitle: (text: string) => void) {
      // Observe the player so captions added after startup are detected.
      const targetContainer =
        document.querySelector('#movie_player') ||
        document.body;

      let lastText = '';

      observer = new MutationObserver(() => {
        const segments = targetContainer.querySelectorAll('.ytp-caption-segment');
        if (!segments.length) return;

        const text = Array.from(segments)
          .map((el) => el.textContent ?? '')
          .join(' ')
          .trim();

        if (text.length > 0 && text !== lastText) {
          lastText = text;
          onSubtitle(text);
        }
      });

      observer.observe(targetContainer, {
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

