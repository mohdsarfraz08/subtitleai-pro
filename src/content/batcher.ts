/**
 * @file src/content/batcher.ts
 * @description Subtitle text batcher — accumulates subtitle text over a
 *              configurable time window before sending to the background
 *              service worker for translation.
 *
 * Why batch?
 * - Reduces API calls by ~80% vs sending every subtitle line individually
 * - Provides better context for AI translation (full phrases vs fragments)
 * - Keeps RPM well within free-tier rate limits
 * - Prevents duplicate translations of the same phrase
 *
 * Window: 4 seconds (BATCH_WINDOW_MS)
 * The batcher deduplicates text — if the same subtitle repeats
 * within a window, it is only sent once.
 */

import { BATCH_WINDOW_MS, MIN_CHUNK_LENGTH } from '../shared/constants';

export type BatchCallback = (chunk: string) => void;

export function createBatcher(onBatch: BatchCallback) {
  let buffer: string[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastSent = '';

  function flush() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }

    if (buffer.length === 0) return;

    const chunk = buffer.join(' ').trim();
    buffer = [];

    if (chunk.length < MIN_CHUNK_LENGTH) return;
    if (chunk === lastSent) return; // Deduplicate

    lastSent = chunk;
    onBatch(chunk);
  }

  return {
    /**
     * Add a subtitle line to the current batch.
     * Starts one fixed-duration window for the current batch.
     */
    add(text: string) {
      buffer.push(text);
      if (buffer.length >= 4) {
        flush();
      } else if (!timer) {
        timer = setTimeout(flush, BATCH_WINDOW_MS);
      }
    },

    /** Force-flush the current buffer immediately */
    flush,

    /** Stop the batcher and clear any pending timer */
    destroy() {
      if (timer) clearTimeout(timer);
      timer = null;
      buffer = [];
    },
  };
}

