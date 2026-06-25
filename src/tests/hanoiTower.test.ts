import { describe, expect, it } from 'vitest';
import { hanoiTowerAlgorithm } from '../algorithms/hanoiTower';
import type { Step, TowerSnapshot } from '../algorithms/types';

describe('hanoiTowerAlgorithm', () => {
  it('moves 3 disks in 7 moves', () => {
    const steps = hanoiTowerAlgorithm.generateSteps(3);
    const moveSteps = steps.filter((step) => step.type === 'move');
    const finalSnapshot = steps.at(-1)?.snapshot as TowerSnapshot;

    expect(steps[0].type).toBe('init');
    expect(steps.some((step) => step.type === 'recursive-call')).toBe(true);
    expect(moveSteps).toHaveLength(7);
    expect(steps.at(-1)?.type).toBe('done');
    expect(finalSnapshot.pegs).toEqual([[], [], [3, 2, 1]]);
  });

  it('moves 1 disk in 1 move', () => {
    const steps = hanoiTowerAlgorithm.generateSteps(1);
    expect(steps.filter((step) => step.type === 'move')).toHaveLength(1);
    expect((steps.at(-1)?.snapshot as TowerSnapshot).pegs).toEqual([[], [], [1]]);
  });

  it('validates disk count from 1 to 8', () => {
    expect(hanoiTowerAlgorithm.validateInput('3')).toEqual({ ok: true, value: 3 });
    expect(hanoiTowerAlgorithm.validateInput('0')).toMatchObject({ ok: false, level: 'error' });
    expect(hanoiTowerAlgorithm.validateInput('9')).toMatchObject({ ok: false, level: 'warning' });
  });

  it('tracks moves and maximum recursive depth', () => {
    const steps = hanoiTowerAlgorithm.generateSteps(3);
    const moveCount = steps.filter((step) => step.type === 'move').length;
    const doneStep = steps.at(-1) as Step;

    expect(doneStep.metrics?.moves).toBe(moveCount);
    expect(doneStep.metrics?.recursiveDepth).toBe(3);
  });

  it('copies tower snapshots for each step', () => {
    const steps = hanoiTowerAlgorithm.generateSteps(3);
    const initSnapshot = steps[0].snapshot as TowerSnapshot;
    const originalInitPegs = initSnapshot.pegs.map((peg) => [...peg]);
    const doneSnapshot = steps.at(-1)?.snapshot as TowerSnapshot;

    doneSnapshot.pegs[2].pop();

    expect(initSnapshot.pegs).toEqual(originalInitPegs);
  });
});
