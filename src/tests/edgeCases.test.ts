import { describe, expect, it } from 'vitest';
import { bubbleSortAlgorithm } from '../algorithms/bubbleSort';
import { quickSortAlgorithm } from '../algorithms/quickSort';
import { nQueensAlgorithm } from '../algorithms/nQueens';
import { hanoiTowerAlgorithm } from '../algorithms/hanoiTower';
import type { SortSnapshot, BoardSnapshot } from '../algorithms/types';

describe('edge cases', () => {
  it('bubbleSort on already-sorted array terminates early', () => {
    const steps = bubbleSortAlgorithm.generateSteps([1, 2, 3, 4, 5]);
    const compareSteps = steps.filter((s) => s.type === 'compare');
    expect(compareSteps.length).toBe(4);
  });

  it('bubbleSort on empty array', () => {
    const steps = bubbleSortAlgorithm.generateSteps([]);
    expect(steps.map((s) => s.type)).toEqual(['init', 'done']);
  });

  it('bubbleSort with single element', () => {
    const steps = bubbleSortAlgorithm.generateSteps([42]);
    expect((steps.at(-1)?.snapshot as SortSnapshot).array).toEqual([42]);
  });

  it('quickSort on empty array', () => {
    const steps = quickSortAlgorithm.generateSteps([]);
    const initStep = steps[0];
    expect(initStep.snapshot).toBeDefined();
    expect((initStep.snapshot as SortSnapshot).range).toBeUndefined();
  });

  it('nQueens on N=2 has no solution', () => {
    const steps = nQueensAlgorithm.generateSteps(2);
    expect(steps.at(-1)?.type).toBe('no-solution');
  });

  it('nQueens on N=1 is trivially solvable', () => {
    const steps = nQueensAlgorithm.generateSteps(1);
    expect(steps.at(-1)?.type).toBe('done');
    const final = steps.at(-1)?.snapshot as BoardSnapshot;
    expect(final.queens).toEqual([{ row: 0, col: 0 }]);
  });

  it('hanoiTower 8 disks produces 2^8-1 = 255 moves', () => {
    const steps = hanoiTowerAlgorithm.generateSteps(8);
    const moves = steps.filter((s) => s.type === 'move');
    expect(moves.length).toBe(255);
  });

  it('hanoiTower disk count > 8 is a warning, not error', () => {
    const r9 = hanoiTowerAlgorithm.validateInput('9');
    expect(r9.ok).toBe(false);
    if (!r9.ok) expect(r9.level).toBe('warning');
  });

  it('nQueens conflict step first conflicts entry is the candidate (not yet placed)', () => {
    const steps = nQueensAlgorithm.generateSteps(4);
    const conflictSteps = steps.filter((s) => s.type === 'conflict');
    expect(conflictSteps.length).toBeGreaterThan(0);
    const snap = conflictSteps[0].snapshot as BoardSnapshot;
    // First entry of conflicts is the tried-but-rejected candidate;
    // it must NOT already be in queens.
    const candidate = snap.conflicts[0];
    const inQueens = snap.queens.some(
      (q) => q.row === candidate.row && q.col === candidate.col,
    );
    expect(inQueens).toBe(false);
  });

  it('quickSort all-equal array does not loop forever', () => {
    const steps = quickSortAlgorithm.generateSteps([3, 3, 3, 3, 3, 3, 3, 3]);
    expect(steps.at(-1)?.type).toBe('done');
    expect((steps.at(-1)?.snapshot as SortSnapshot).array).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
  });
});
