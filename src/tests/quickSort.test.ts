import { describe, expect, it } from 'vitest';
import { quickSortAlgorithm } from '../algorithms/quickSort';
import type { SortSnapshot, Step } from '../algorithms/types';

function finalArray(input: number[]) {
  const steps = quickSortAlgorithm.generateSteps(input);
  return (steps.at(-1)?.snapshot as SortSnapshot).array;
}

describe('quickSortAlgorithm', () => {
  it('handles empty and single-element arrays', () => {
    expect(finalArray([])).toEqual([]);
    expect(finalArray([7])).toEqual([7]);
  });

  it('sorts a normal array and records partition steps', () => {
    const steps = quickSortAlgorithm.generateSteps([6, 1, 7, 3, 9]);
    expect(finalArray([6, 1, 7, 3, 9])).toEqual([1, 3, 6, 7, 9]);
    expect(steps.some((step) => step.type === 'partition')).toBe(true);
  });

  it('preserves duplicate values', () => {
    expect(finalArray([4, 2, 4, 1])).toEqual([1, 2, 4, 4]);
  });

  it('sorts ordered, reverse ordered, and all-equal arrays', () => {
    expect(finalArray([1, 2, 3, 4])).toEqual([1, 2, 3, 4]);
    expect(finalArray([4, 3, 2, 1])).toEqual([1, 2, 3, 4]);
    expect(finalArray([5, 5, 5, 5])).toEqual([5, 5, 5, 5]);
  });

  it('does not mutate input arrays or previous snapshots', () => {
    const input = [6, 1, 7, 3, 9];
    const steps = quickSortAlgorithm.generateSteps(input);
    const snapshots = steps.map((step) => {
      const snapshot = step.snapshot as SortSnapshot;
      return {
        array: [...snapshot.array],
        range: snapshot.range ? [...snapshot.range] : undefined,
        pivotIndex: snapshot.pivotIndex,
        highlightRange: step.highlights?.range ? [...step.highlights.range] : undefined,
      };
    });

    input[0] = 99;

    steps.forEach((step, index) => {
      const snapshot = step.snapshot as SortSnapshot;
      expect(snapshot.array).toEqual(snapshots[index].array);
      expect(snapshot.range).toEqual(snapshots[index].range);
      expect(snapshot.pivotIndex).toBe(snapshots[index].pivotIndex);
      expect(step.highlights?.range).toEqual(snapshots[index].highlightRange);
    });
  });

  it('records pivot range highlights and cumulative metrics', () => {
    const steps = quickSortAlgorithm.generateSteps([6, 1, 7, 3, 9]);
    const partitionStep = steps.find((step) => step.type === 'partition') as Step;
    const compareSteps = steps.filter((step) => step.type === 'compare');
    const swapSteps = steps.filter((step) => step.type === 'swap');
    const doneStep = steps.at(-1) as Step;

    expect((partitionStep.snapshot as SortSnapshot).range).toEqual([0, 4]);
    expect((partitionStep.snapshot as SortSnapshot).pivotIndex).toBe(4);
    expect(partitionStep.highlights?.range).toEqual([0, 4]);
    expect(partitionStep.highlights?.pivotIndex).toBe(4);
    expect(doneStep.metrics).toEqual({
      comparisons: compareSteps.length,
      swaps: swapSteps.length,
      recursiveDepth: 3,
    });
  });
});
