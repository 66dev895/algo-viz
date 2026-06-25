import { describe, expect, it } from 'vitest';
import { getNextIndex, getPreviousIndex, getResetIndex } from '../player/playerState';

describe('playerState helpers', () => {
  it('does not advance beyond the final step', () => {
    expect(getNextIndex(2, 3)).toBe(2);
  });

  it('does not move before the first step', () => {
    expect(getPreviousIndex(0)).toBe(0);
  });

  it('resets to the first step', () => {
    expect(getResetIndex()).toBe(0);
  });
});
