import { describe, expect, it } from 'vitest';
import { bubbleSortAlgorithm } from '../algorithms/bubbleSort';
import type { SortSnapshot } from '../algorithms/types';

function arrayAt(step: { snapshot: unknown }) {
  return (step.snapshot as SortSnapshot).array;
}

describe('bubbleSortAlgorithm', () => {
  it('sorts a normal array and records compare/swap steps', () => {
    const input = [5, 3, 8, 1, 2];
    const steps = bubbleSortAlgorithm.generateSteps(input);
    expect(input).toEqual([5, 3, 8, 1, 2]);
    expect(steps[0].type).toBe('init');
    expect(steps.at(-1)?.type).toBe('done');
    expect(arrayAt(steps[0])).toEqual([5, 3, 8, 1, 2]);
    expect(arrayAt(steps.at(-1)!)).toEqual([1, 2, 3, 5, 8]);
    expect(steps.some((step) => step.type === 'compare')).toBe(true);
    expect(steps.some((step) => step.type === 'swap')).toBe(true);
    expect(steps.at(-1)?.metrics).toEqual({ comparisons: 10, swaps: 7 });
  });

  it('keeps historical snapshots immutable after later swaps', () => {
    const steps = bubbleSortAlgorithm.generateSteps([3, 2, 1]);
    const initialSnapshot = arrayAt(steps[0]);
    expect(arrayAt(steps.at(-1)!)).toEqual([1, 2, 3]);
    expect(initialSnapshot).toEqual([3, 2, 1]);
  });

  it('handles a single element array', () => {
    const steps = bubbleSortAlgorithm.generateSteps([7]);
    expect(arrayAt(steps.at(-1)!)).toEqual([7]);
    expect(steps.map((step) => step.type)).toEqual(['init', 'done']);
    expect(steps.at(-1)?.metrics).toEqual({ comparisons: 0, swaps: 0 });
  });
});
