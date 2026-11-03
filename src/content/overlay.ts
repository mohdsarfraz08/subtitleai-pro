/**
 * @file src/content/overlay.ts
 * @description Video subtitle overlay manager.
 *
 * Creates and manages a <div> overlay positioned directly above the
 * HTML5 <video> element. The overlay mimics the look of native closed
 * captions: translucent dark background, white sans-serif text.
 *
 * Security: The overlay ONLY renders translated subtitle text.
 * innerHTML is avoided — text is set via textContent to prevent XSS.
 */

import { OVERLAY_ELEMENT_ID } from '../shared/constants';

export interface Overlay {
  show(text: string): void;
  hide(): void;
  destroy(): void;
  updateFontSize(size: number): void;
}

export function createOverlay(): Overlay | null {
  const video = document.querySelector('video');
  if (!video) return null;

  // Create the overlay container
  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ELEMENT_ID;

  // Insert next to the video in the DOM
  const parent = video.parentElement;
  if (!parent) return null;

  // Ensure parent has relative positioning for absolute child
  if (getComputedStyle(parent).position === 'static') {
    parent.style.position = 'relative';
  }

  parent.appendChild(overlay);

  // Keep overlay aligned when video resizes (fullscreen toggle, etc.)
  const resizeObserver = new ResizeObserver(() => {
    // CSS handles sizing; no action needed here
  });
  resizeObserver.observe(video);

  return {
    show(text: string) {
      overlay.style.display = 'block';

      // Use textContent to prevent any XSS risk
      const span = document.createElement('span');
      span.className = 'subtitleai-text';
      span.textContent = text;

      overlay.innerHTML = '';
      overlay.appendChild(span);
    },

    hide() {
      overlay.style.display = 'none';
    },

    updateFontSize(size: number) {
      overlay.style.fontSize = `${size}px`;
    },

    destroy() {
      resizeObserver.disconnect();
      overlay.remove();
    },
  };
}

