import type { Algorithm, BoardSnapshot, Position, Step } from './types';
import { parseIntegerInput } from '../utils/inputParser';

function copyPositions(positions: Position[]): Position[] {
  return positions.map((position) => ({ ...position }));
}

function createBoardSnapshot(size: number, queens: Position[], conflicts: Position[] = []): BoardSnapshot {
  return {
    size,
    queens: copyPositions(queens),
    conflicts: copyPositions(conflicts),
  };
}

function findConflicts(queens: Position[], candidate: Position): Position[] {
  const conflicts = queens.filter((queen) => {
    if (queen.col === candidate.col) return true;
    return Math.abs(queen.row - candidate.row) === Math.abs(queen.col - candidate.col);
  });

  return conflicts.length > 0 ? [candidate, ...conflicts] : [];
}

export const nQueensAlgorithm: Algorithm<number> = {
  id: 'n-queens',
  name: 'N 皇后',
  category: 'backtrack',
  difficulty: '进阶',
  defaultInput: '4',
  description:
    '逐行尝试放置皇后，遇到列或对角线冲突时回退，直到找到第一个可行解。\n' +
    '【关键步骤讲解】\n' +
    '• 为什么用回溯：N 皇后是经典回溯问题，求一个解即可，不需要穷举所有排列；用回溯剪掉不可能的分支。\n' +
    '• 为什么逐行放：每行必须恰好放一个皇后，逐行放置可避免行冲突，只需判定列冲突与对角线冲突。\n' +
    '• 冲突判定：同列 q.col === col，或对角线 |row - q.row| === |col - q.col|（统一公式同时覆盖 "/" 和 "\\" 两条对角线）。\n' +
    '• 关键步骤：try 尝试放置、conflict 冲突跳过、place 放置皇后、backtrack 撤销并尝试下一列。\n' +
    '• 无解情况：N=2、N=3 没有可行解，输出 no-solution 终止步而不是 done，明确告诉用户当前 N 无解。',
  complexity: {
    worst: 'O(N!)',
    space: 'O(N)',
  },
  validateInput(rawInput) {
    return parseIntegerInput(rawInput, { min: 1, max: 8, label: '棋盘规模 N' });
  },
  generateSteps(size) {
    const queens: Position[] = [];
    const steps: Step[] = [];
    let backtracks = 0;
    let maxDepth = 0;

    const pushStep = (
      type: Step['type'],
      title: string,
      description: string,
      conflicts: Position[] = [],
      highlightCells: Position[] = [],
    ) => {
      steps.push({
        type,
        title,
        description,
        snapshot: createBoardSnapshot(size, queens, conflicts),
        highlights: highlightCells.length > 0 ? { cells: copyPositions(highlightCells) } : undefined,
        metrics: {
          backtracks,
          recursiveDepth: maxDepth,
        },
      });
    };

    pushStep('init', '初始化棋盘', `创建 ${size} x ${size} 棋盘，从第 1 行开始尝试放置皇后。`);

    const solveRow = (row: number): boolean => {
      maxDepth = Math.max(maxDepth, row);

      if (row === size) {
        maxDepth = Math.max(maxDepth, size);
        return true;
      }

      for (let col = 0; col < size; col += 1) {
        const candidate: Position = { row, col };
        const candidateLabel = `第 ${row + 1} 行第 ${col + 1} 列`;

        pushStep('try', '尝试位置', `尝试在${candidateLabel}放置皇后。`, [], [candidate]);

        const conflicts = findConflicts(queens, candidate);
        if (conflicts.length > 0) {
          pushStep('conflict', '发现冲突', `${candidateLabel}与已有皇后位于同一列或同一对角线，不能放置。`, conflicts, conflicts);
          continue;
        }

        queens.push(candidate);
        maxDepth = Math.max(maxDepth, queens.length);
        pushStep('place', '放置皇后', `${candidateLabel}安全，放置皇后并进入下一行。`, [], [candidate]);

        if (solveRow(row + 1)) {
          return true;
        }

        const removedQueen = queens.pop();
        if (removedQueen) {
          backtracks += 1;
          pushStep(
            'backtrack',
            '回溯撤销',
            `第 ${removedQueen.row + 1} 行没有找到后续可行解，撤销第 ${removedQueen.row + 1} 行第 ${removedQueen.col + 1} 列的皇后。`,
            [],
            [removedQueen],
          );
        }
      }

      return false;
    };

    const solved = solveRow(0);
    if (solved) {
      pushStep('done', '找到解法', `已找到 ${size} 皇后的第一个可行摆放方案。`, [], queens);
    } else {
      pushStep('no-solution', '无可行解', `${size} 皇后问题不存在可行摆放方案。`);
    }

    return steps;
  },
};
