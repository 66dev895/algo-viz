export function getNextIndex(currentIndex: number, stepCount: number): number {
  if (stepCount <= 0) return 0;
  return Math.min(currentIndex + 1, stepCount - 1);
}

export function getPreviousIndex(currentIndex: number): number {
  return Math.max(currentIndex - 1, 0);
}

export function getResetIndex(): number {
  return 0;
}
