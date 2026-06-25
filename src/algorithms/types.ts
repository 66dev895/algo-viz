export type AlgorithmId = 'bubble-sort' | 'quick-sort' | 'n-queens' | 'hanoi-tower';

export type AlgorithmCategory = 'sort' | 'backtrack' | 'recursion';

export type AlgorithmDifficulty = '基础' | '中等' | '进阶';

export type StepType =
  | 'init'
  | 'compare'
  | 'swap'
  | 'partition'
  | 'try'
  | 'conflict'
  | 'place'
  | 'backtrack'
  | 'recursive-call'
  | 'move'
  | 'done'
  | 'no-solution';

export interface Highlight {
  indices?: number[];
  pivotIndex?: number;
  range?: [number, number];
  cells?: Position[];
  pegs?: number[];
  disks?: number[];
}

export interface Position {
  row: number;
  col: number;
}

export interface SortSnapshot {
  array: number[];
  range?: [number, number];
  pivotIndex?: number;
}

export interface BoardSnapshot {
  size: number;
  queens: Position[];
  conflicts: Position[];
}

export interface TowerSnapshot {
  pegs: number[][];
}

export type StepSnapshot = SortSnapshot | BoardSnapshot | TowerSnapshot;

export interface StepMetrics {
  comparisons?: number;
  swaps?: number;
  moves?: number;
  backtracks?: number;
  recursiveDepth?: number;
}

export interface Step {
  type: StepType;
  title?: string;
  description: string;
  snapshot: StepSnapshot;
  highlights?: Highlight;
  metrics?: StepMetrics;
}

export type ValidationLevel = 'error' | 'warning';

export type ValidationResult<T> =
  | {
      ok: true;
      value: T;
    }
  | {
      ok: false;
      level: ValidationLevel;
      message: string;
    };

export interface Complexity {
  best?: string;
  average?: string;
  worst: string;
  space: string;
}

export interface Algorithm<TInput = number[] | number> {
  id: AlgorithmId;
  name: string;
  category: AlgorithmCategory;
  difficulty: AlgorithmDifficulty;
  defaultInput: string;
  description: string;
  complexity: Complexity;
  validateInput(rawInput: string): ValidationResult<TInput>;
  generateSteps(input: TInput): Step[];
}
