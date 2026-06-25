import { describe, expect, it } from 'vitest';
import { nQueensAlgorithm } from '../algorithms/nQueens';
import type { BoardSnapshot, Step } from '../algorithms/types';

function isValidSolution(snapshot: BoardSnapshot): boolean {
  const queens = snapshot.queens;
  for (let i = 0; i < queens.length; i += 1) {
    for (let j = i + 1; j < queens.length; j += 1) {
      const a = queens[i];
      const b = queens[j];
      if (a.row === b.row || a.col === b.col) return false;
      if (Math.abs(a.row - b.row) === Math.abs(a.col - b.col)) return false;
    }
  }
  return queens.length === snapshot.size;
}

describe('nQueensAlgorithm', () => {
  it('finds a valid solution for N = 4', () => {
    const steps = nQueensAlgorithm.generateSteps(4);
    const finalSnapshot = steps.at(-1)?.snapshot as BoardSnapshot;

    expect(steps[0].type).toBe('init');
    expect(steps.some((step) => step.type === 'try')).toBe(true);
    expect(steps.some((step) => step.type === 'place')).toBe(true);
    expect(steps.some((step) => step.type === 'backtrack')).toBe(true);
    expect(steps.at(-1)?.type).toBe('done');
    expect(isValidSolution(finalSnapshot)).toBe(true);
  });

  it('records no-solution for N = 3', () => {
    const steps = nQueensAlgorithm.generateSteps(3);
    const finalSnapshot = steps.at(-1)?.snapshot as BoardSnapshot;

    expect(steps.some((step) => step.type === 'conflict')).toBe(true);
    expect(steps.at(-1)?.type).toBe('no-solution');
    expect(finalSnapshot.queens).toEqual([]);
  });

  it('validates board size from 1 to 8', () => {
    expect(nQueensAlgorithm.validateInput('4')).toEqual({ ok: true, value: 4 });
    expect(nQueensAlgorithm.validateInput('0')).toMatchObject({ ok: false, level: 'error' });
    expect(nQueensAlgorithm.validateInput('9')).toMatchObject({ ok: false, level: 'warning' });
  });

  it('tracks backtracks and maximum recursive depth', () => {
    const steps = nQueensAlgorithm.generateSteps(4);
    const backtrackCount = steps.filter((step) => step.type === 'backtrack').length;
    const doneStep = steps.at(-1) as Step;

    expect(doneStep.metrics?.backtracks).toBe(backtrackCount);
    expect(doneStep.metrics?.recursiveDepth).toBe(4);
  });

  it('copies board snapshots for each step', () => {
    const steps = nQueensAlgorithm.generateSteps(4);
    const firstPlaceStep = steps.find((step) => step.type === 'place') as Step;
    const placeSnapshot = firstPlaceStep.snapshot as BoardSnapshot;
    const originalQueens = placeSnapshot.queens.map((queen) => ({ ...queen }));
    const originalConflicts = placeSnapshot.conflicts.map((cell) => ({ ...cell }));

    const laterDoneSnapshot = steps.at(-1)?.snapshot as BoardSnapshot;
    laterDoneSnapshot.queens[0].row = 99;

    expect(placeSnapshot.queens).toEqual(originalQueens);
    expect(placeSnapshot.conflicts).toEqual(originalConflicts);
  });
});
