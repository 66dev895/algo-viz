import type { Algorithm, Step, TowerSnapshot } from './types';
import { parseIntegerInput } from '../utils/inputParser';

function createTowerSnapshot(pegs: number[][]): TowerSnapshot {
  return {
    pegs: pegs.map((peg) => [...peg]),
  };
}

function pegName(index: number): string {
  return ['A', 'B', 'C'][index] ?? String(index + 1);
}

export const hanoiTowerAlgorithm: Algorithm<number> = {
  id: 'hanoi-tower',
  name: '汉诺塔',
  category: 'recursion',
  difficulty: '中等',
  defaultInput: '3',
  description:
    '通过递归先移动上方子问题，再移动最大圆盘，最后把子问题移到目标柱。\n' +
    '【关键步骤讲解】\n' +
    '• 为什么用递归：3 步分解天然适合递归——n 盘问题可拆为"把上方 n-1 盘移开、移动最大盘、把 n-1 盘移过来"3 步。\n' +
    '• move(n, from, aux, to)：n=1 时直接把圆盘从 from 移到 to；n>1 时先 move(n-1, from, to, aux) 把上方移到辅助柱，再 move(from, to) 移最大盘，最后 move(n-1, aux, from, to) 把子问题移到目标柱。\n' +
    '• 移动次数公式：2^n - 1（3 盘 7 次、5 盘 31 次、7 盘 127 次、8 盘 255 次），指数级增长。\n' +
    '• 关键约束：大圆盘永远不能放在小圆盘上面，三根柱的圆盘数组自底向上必须严格递增（数组末尾是当前可移动的栈顶小盘）。',
  complexity: {
    worst: 'O(2^n)',
    space: 'O(n)',
  },
  validateInput(rawInput) {
    return parseIntegerInput(rawInput, { min: 1, max: 8, label: '圆盘数量' });
  },
  generateSteps(diskCount) {
    const pegs: number[][] = [[], [], []];
    for (let disk = diskCount; disk >= 1; disk -= 1) {
      pegs[0].push(disk);
    }

    const steps: Step[] = [];
    let moves = 0;
    let maxDepth = 0;

    const pushStep = (
      type: Step['type'],
      title: string,
      description: string,
      highlights?: Step['highlights'],
    ) => {
      steps.push({
        type,
        title,
        description,
        snapshot: createTowerSnapshot(pegs),
        highlights: highlights
          ? {
              pegs: highlights.pegs ? [...highlights.pegs] : undefined,
              disks: highlights.disks ? [...highlights.disks] : undefined,
            }
          : undefined,
        metrics: {
          moves,
          recursiveDepth: maxDepth,
        },
      });
    };

    pushStep('init', '初始化圆盘', `将 ${diskCount} 个圆盘按从大到小放在 A 柱，目标是全部移动到 C 柱。`);

    const moveStack = (count: number, from: number, to: number, helper: number, depth: number) => {
      maxDepth = Math.max(maxDepth, depth);

      pushStep(
        'recursive-call',
        '递归分解',
        `处理子问题：将 ${count} 个圆盘从 ${pegName(from)} 柱移动到 ${pegName(to)} 柱，借助 ${pegName(helper)} 柱。`,
        { pegs: [from, to, helper] },
      );

      if (count === 1) {
        const disk = pegs[from].pop();
        if (disk === undefined) return;

        pegs[to].push(disk);
        moves += 1;

        pushStep('move', '移动圆盘', `将圆盘 ${disk} 从 ${pegName(from)} 柱移动到 ${pegName(to)} 柱。`, {
          pegs: [from, to],
          disks: [disk],
        });
        return;
      }

      moveStack(count - 1, from, helper, to, depth + 1);

      const disk = pegs[from].pop();
      if (disk !== undefined) {
        pegs[to].push(disk);
        moves += 1;
        pushStep('move', '移动圆盘', `将圆盘 ${disk} 从 ${pegName(from)} 柱移动到 ${pegName(to)} 柱。`, {
          pegs: [from, to],
          disks: [disk],
        });
      }

      moveStack(count - 1, helper, to, from, depth + 1);
    };

    moveStack(diskCount, 0, 2, 1, 1);

    pushStep('done', '移动完成', `共移动 ${moves} 次，所有圆盘已经从 A 柱移动到 C 柱。`, {
      pegs: [2],
    });

    return steps;
  },
};
