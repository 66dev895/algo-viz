export function createDefaultArray(): number[] {
  return [42, 17, 68, 9, 33, 55, 24, 76];
}

export function createRandomArray(length = 12): number[] {
  return Array.from({ length }, (_, index) => ((index * 37 + 19) % 90) + 10);
}
