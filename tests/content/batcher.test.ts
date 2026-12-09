/**
 * @file tests/content/batcher.test.ts
 * @description Unit tests for subtitle text accumulation & batching.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createBatcher } from '../../src/content/batcher';

describe('Subtitle Batcher', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('batches subtitles within the time window and flushes', () => {
    const callback = vi.fn();
    const batcher = createBatcher(callback);

    batcher.add('Hello world');
    batcher.add('this is a test');

    expect(callback).not.toHaveBeenCalled();

    // Advance past BATCH_WINDOW_MS (4000ms)
    vi.advanceTimersByTime(4500);

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('Hello world this is a test');
  });

  it('does not reset the window while subtitles continue arriving', () => {
    const callback = vi.fn();
    const batcher = createBatcher(callback);

    batcher.add('First subtitle line');
    vi.advanceTimersByTime(3000);
    batcher.add('Second subtitle line');
    vi.advanceTimersByTime(1000);

    expect(callback).toHaveBeenCalledWith('First subtitle line Second subtitle line');
  });

  it('flushes when four lines accumulate', () => {
    const callback = vi.fn();
    const batcher = createBatcher(callback);

    batcher.add('First subtitle line');
    batcher.add('Second subtitle line');
    batcher.add('Third subtitle line');
    batcher.add('Fourth subtitle line');

    expect(callback).toHaveBeenCalledWith(
      'First subtitle line Second subtitle line Third subtitle line Fourth subtitle line',
    );
  });

  it('deduplicates identical repeated subtitle chunks', () => {
    const callback = vi.fn();
    const batcher = createBatcher(callback);

    batcher.add('Duplicate subtitle line');
    vi.advanceTimersByTime(4500);
    expect(callback).toHaveBeenCalledTimes(1);

    // Add identical content again
    batcher.add('Duplicate subtitle line');
    vi.advanceTimersByTime(4500);
    // Should NOT call again because it matches lastSent
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('ignores chunks shorter than MIN_CHUNK_LENGTH', () => {
    const callback = vi.fn();
    const batcher = createBatcher(callback);

    batcher.add('Hi'); // only 2 chars < 5
    vi.advanceTimersByTime(4500);

    expect(callback).not.toHaveBeenCalled();
  });

  it('flushes immediately when requested', () => {
    const callback = vi.fn();
    const batcher = createBatcher(callback);

    batcher.add('Immediate subtitle text');
    batcher.flush();

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('Immediate subtitle text');
  });
});

