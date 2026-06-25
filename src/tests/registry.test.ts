import { describe, expect, it } from 'vitest';
import { algorithms, getAlgorithmById } from '../algorithms/registry';

describe('algorithm registry', () => {
  it('registers all four required algorithms', () => {
    expect(algorithms.map((algorithm) => algorithm.id)).toEqual([
      'bubble-sort',
      'quick-sort',
      'n-queens',
      'hanoi-tower',
    ]);
  });

  it('looks up an algorithm by id', () => {
    expect(getAlgorithmById('quick-sort').name).toBe('快速排序');
  });
});
