import type { Algorithm, SortSnapshot, Step } from './types';
import { parseNumberArrayInput } from '../utils/inputParser';

function createSortSnapshot(array: number[]): SortSnapshot {
  return {
    array: [...array],
  };
}

export const bubbleSortAlgorithm: Algorithm<number[]> = {
  id: 'bubble-sort',
  name: '冒泡排序',
  category: 'sort',
  difficulty: '基础',
  defaultInput: '5, 3, 8, 1, 2',
  description:
    '依次比较相邻元素，将较大的元素交换到数组右侧。\n' +
    '【关键步骤讲解】\n' +
    '• 为什么叫"冒泡"：每轮比较后，最大值会像气泡一样"冒"到数组右端，因此每轮结束时末尾元素可固定为已排序。\n' +
    '• 为什么需要 n-1 轮：n 个元素最多需要 n-1 轮比较 + 交换就能全部归位，最后一轮只剩 1 个元素无需比较。\n' +
    '• 为什么有早停：若一轮内没有任何交换，说明数组已经有序，可以提前终止，把最好情况复杂度从 O(n²) 降到 O(n)。\n' +
    '• compare 步：检查 array[j] 与 array[j+1] 大小关系；swap 步：把逆序对交换过来。',
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  validateInput(rawInput) {
    return parseNumberArrayInput(rawInput);
  },
  generateSteps(input) {
    const array = [...input];
    const steps: Step[] = [];
    let comparisons = 0;
    let swaps = 0;

    steps.push({
      type: 'init',
      title: '初始化',
      description: `准备对 ${array.length} 个元素执行冒泡排序。`,
      snapshot: createSortSnapshot(array),
      metrics: { comparisons, swaps },
    });

    for (let pass = 0; pass < array.length - 1; pass += 1) {
      let swappedInPass = false;
      const unsortedEnd = array.length - 1 - pass;

      for (let index = 0; index < unsortedEnd; index += 1) {
        const nextIndex = index + 1;
        comparisons += 1;

        steps.push({
          type: 'compare',
          title: '比较相邻元素',
          description: `比较第 ${index + 1} 个元素 ${array[index]} 和第 ${nextIndex + 1} 个元素 ${array[nextIndex]}。`,
          snapshot: createSortSnapshot(array),
          highlights: { indices: [index, nextIndex] },
          metrics: { comparisons, swaps },
        });

        if (array[index] > array[nextIndex]) {
          const leftValue = array[index];
          const rightValue = array[nextIndex];
          [array[index], array[nextIndex]] = [array[nextIndex], array[index]];
          swaps += 1;
          swappedInPass = true;

          steps.push({
            type: 'swap',
            title: '交换元素',
            description: `交换值 ${leftValue} 和 ${rightValue}，较大的值 ${leftValue} 继续向右移动。`,
            snapshot: createSortSnapshot(array),
            highlights: { indices: [index, nextIndex] },
            metrics: { comparisons, swaps },
          });
        }
      }

      if (!swappedInPass) {
        break;
      }
    }

    steps.push({
      type: 'done',
      title: '排序完成',
      description: '数组已经按从小到大的顺序排列完成。',
      snapshot: createSortSnapshot(array),
      metrics: { comparisons, swaps },
    });

    return steps;
  },
};
