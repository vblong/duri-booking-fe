export function sortArray<T extends { sortOrder: number }>(input: T[]): T[] {
  const sorted = input.slice();
  sorted.sort((a, b) => a.sortOrder - b.sortOrder);
  return sorted;
}
