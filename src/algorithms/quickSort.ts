import type { Algorithm, Highlight, SortSnapshot, Step } from './types';
import { parseNumberArrayInput } from '../utils/inputParser';

function createSortSnapshot(
  array: number[],
  range?: [number, number],
  pivotIndex?: number,
): SortSnapshot {
  const snapshot: SortSnapshot = {
    array: [...array],
  };

  if (range) {
    snapshot.range = [range[0], range[1]];
  }

  if (pivotIndex !== undefined) {
    snapshot.pivotIndex = pivotIndex;
  }

  return snapshot;
}

function createHighlight(highlight: Highlight): Highlight {
  return {
    indices: highlight.indices ? [...highlight.indices] : undefined,
    pivotIndex: highlight.pivotIndex,
    range: highlight.range ? [highlight.range[0], highlight.range[1]] : undefined,
    cells: highlight.cells?.map((cell) => ({ ...cell })),
    pegs: highlight.pegs ? [...highlight.pegs] : undefined,
    disks: highlight.disks ? [...highlight.disks] : undefined,
  };
}

export const quickSortAlgorithm: Algorithm<number[]> = {
  id: 'quick-sort',
  name: '快速排序',
  category: 'sort',
  difficulty: '中等',
  defaultInput: '6, 1, 7, 3, 9',
  description:
    '选取右侧元素作为枢轴，将较小元素放到左侧分区，再递归处理左右两边。\n' +
    '【关键步骤讲解】\n' +
    '• 为什么叫"分治"：每轮 partition 把问题分成两个更小的子区间递归处理，整体复杂度为 O(n log n)。\n' +
    '• 为什么选末尾为枢轴（Lomuto 方案）：实现简单、partition 阶段每一步都有明确语义，步骤可读性最高。\n' +
    '• partition 阶段：双指针 i（已分区边界）与 j（扫描指针），把 ≤ pivot 的元素换到左侧。\n' +
    '• pivot 归位：partition 结束后 pivot 元素被换到 i 位置，左侧全 ≤ pivot、右侧全 > pivot，pivot 不再参与后续递归。\n' +
    '• 最坏情况：已排序或全相等时 partition 退化为 O(n)，整体复杂度退化为 O(n²)。',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: '平均 O(log n)，最坏 O(n)',
  },
  validateInput(rawInput) {
    return parseNumberArrayInput(rawInput);
  },
  generateSteps(input) {
    const array = [...input];
    const steps: Step[] = [];
    let comparisons = 0;
    let swaps = 0;
    let maxDepth = 0;

    const pushStep = (
      type: Step['type'],
      title: string,
      description: string,
      options: {
        range?: [number, number];
        pivotIndex?: number;
        highlights?: Step['highlights'];
      } = {},
    ) => {
      steps.push({
        type,
        title,
        description,
        snapshot: createSortSnapshot(array, options.range, options.pivotIndex),
        highlights: options.highlights ? createHighlight(options.highlights) : undefined,
        metrics: {
          comparisons,
          swaps,
          recursiveDepth: maxDepth,
        },
      });
    };

    pushStep(
      'init',
      '初始化',
      `准备对 ${array.length} 个元素执行快速排序。`,
      array.length > 0 ? { range: [0, array.length - 1] as [number, number] } : {},
    );

    const sortRange = (left: number, right: number, depth: number) => {
      if (left >= right) {
        return;
      }

      maxDepth = Math.max(maxDepth, depth);

      const range: [number, number] = [left, right];
      const pivotPosition = right;
      const pivotValue = array[pivotPosition];

      pushStep(
        'partition',
        '分区',
        `以第 ${pivotPosition + 1} 个元素 ${pivotValue} 作为枢轴，对第 ${left + 1} 到第 ${right + 1} 个元素进行分区。`,
        {
          range,
          pivotIndex: pivotPosition,
          highlights: { range, pivotIndex: pivotPosition },
        },
      );

      let storeIndex = left - 1;

      for (let index = left; index < right; index += 1) {
        comparisons += 1;

        pushStep(
          'compare',
          '比较元素',
          `比较第 ${index + 1} 个元素 ${array[index]} 与枢轴值 ${pivotValue}，判断是否需要放入左侧分区。`,
          {
            range,
            pivotIndex: pivotPosition,
            highlights: { indices: [index, pivotPosition], range, pivotIndex: pivotPosition },
          },
        );

        if (array[index] <= pivotValue) {
          storeIndex += 1;

          if (storeIndex !== index) {
            const leftValue = array[storeIndex];
            const currentValue = array[index];
            [array[storeIndex], array[index]] = [array[index], array[storeIndex]];
            swaps += 1;

            pushStep(
              'swap',
              '交换元素',
              `将第 ${index + 1} 个元素 ${currentValue} 与第 ${storeIndex + 1} 个位置的值 ${leftValue} 交换，让不大于枢轴的元素移到左侧。`,
              {
                range,
                pivotIndex: pivotPosition,
                highlights: { indices: [storeIndex, index], range, pivotIndex: pivotPosition },
              },
            );
          }
        }
      }

      const pivotTargetIndex = storeIndex + 1;

      if (pivotTargetIndex !== pivotPosition) {
        const pivotValueToMove = array[pivotPosition];
        const displacedValue = array[pivotTargetIndex];
        [array[pivotTargetIndex], array[pivotPosition]] = [array[pivotPosition], array[pivotTargetIndex]];
        swaps += 1;

        pushStep(
          'swap',
          '交换枢轴',
          `将枢轴值 ${pivotValueToMove} 与第 ${pivotTargetIndex + 1} 个位置的值 ${displacedValue} 交换，完成这一轮分区。`,
          {
            range,
            pivotIndex: pivotTargetIndex,
            highlights: { indices: [pivotTargetIndex, pivotPosition], range, pivotIndex: pivotTargetIndex },
          },
        );
      }

      sortRange(left, pivotTargetIndex - 1, depth + 1);
      sortRange(pivotTargetIndex + 1, right, depth + 1);
    };

    if (array.length > 1) {
      sortRange(0, array.length - 1, 1);
    }

    pushStep(
      'done',
      '排序完成',
      '数组已经按从小到大的顺序排列完成。',
      array.length > 0 ? { range: [0, array.length - 1] as [number, number] } : {},
    );

    return steps;
  },
};
