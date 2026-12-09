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
  let trackList: TextTrackList | null = null;
  let addTrackHandler: ((event: TrackEvent) => void) | null = null;

  return {
    start(onSubtitle: (text: string) => void) {
      const video = document.querySelector('video');
      if (!video) return;

      const attachTrack = (track: TextTrack) => {
        if (track.kind !== 'subtitles' && track.kind !== 'captions') return;
        if (activeTrack) return;

        activeTrack = track;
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
      };

      trackList = video.textTracks;
      Array.from(trackList).forEach(attachTrack);

      addTrackHandler = (event: TrackEvent) => {
        if (event.track) attachTrack(event.track);
      };
      trackList.addEventListener('addtrack', addTrackHandler);
    },

    stop() {
      if (activeTrack && cueChangeHandler) {
        activeTrack.removeEventListener('cuechange', cueChangeHandler);
      }
      if (trackList && addTrackHandler) {
        trackList.removeEventListener('addtrack', addTrackHandler);
      }
      activeTrack = null;
      cueChangeHandler = null;
      trackList = null;
      addTrackHandler = null;
    },
  };
}

