/**
 * @file src/content/platforms/generic.ts
 * @description Generic subtitle scraper for unknown video platforms.
 *
 * Strategy:
 * 1. Find the first <video> element on the page
 * 2. Find any associated <track kind="subtitles"> or <track kind="captions">
 * 3. Listen to the video's `cuechange` event on the active TextTrack
 * 4. Extract cue text on each change
 *
 * This works for any standard HTML5 video with WebVTT/SRT tracks.
 */

import type { SubtitleScraper } from './youtube';

export function createGenericScraper(): SubtitleScraper {
  let activeTrack: TextTrack | null = null;
  let cueChangeHandler: (() => void) | null = null;

  return {
    start(onSubtitle: (text: string) => void) {
      const video = document.querySelector('video');
      if (!video) return;

      // Find the first subtitle or caption track
      const tracks = Array.from(video.textTracks);
      activeTrack = tracks.find(
        (t) => t.kind === 'subtitles' || t.kind === 'captions',
      ) ?? null;

      if (!activeTrack) return;

      // Must be set to 'hidden' or 'showing' to fire cuechange events
      if (activeTrack.mode === 'disabled') {
        activeTrack.mode = 'hidden';
      }

      cueChangeHandler = () => {
        if (!activeTrack?.activeCues) return;
        const text = Array.from(activeTrack.activeCues)
          .map((cue) => (cue as VTTCue).text)
          .join(' ')
          .trim();

        if (text.length > 0) {
          onSubtitle(text);
        }
      };

      activeTrack.addEventListener('cuechange', cueChangeHandler);
    },

    stop() {
      if (activeTrack && cueChangeHandler) {
        activeTrack.removeEventListener('cuechange', cueChangeHandler);
      }
      activeTrack = null;
      cueChangeHandler = null;
    },
  };
}

