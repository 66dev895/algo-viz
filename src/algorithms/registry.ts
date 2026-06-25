import { bubbleSortAlgorithm } from './bubbleSort';
import { hanoiTowerAlgorithm } from './hanoiTower';
import { nQueensAlgorithm } from './nQueens';
import { quickSortAlgorithm } from './quickSort';
import type { Algorithm, AlgorithmId } from './types';

export const algorithms: Algorithm[] = [
  bubbleSortAlgorithm,
  quickSortAlgorithm,
  nQueensAlgorithm,
  hanoiTowerAlgorithm,
];

export function getAlgorithmById(id: AlgorithmId): Algorithm {
  const algorithm = algorithms.find((item) => item.id === id);
  if (!algorithm) {
    throw new Error(`Unknown algorithm: ${id}`);
  }
  return algorithm;
}
