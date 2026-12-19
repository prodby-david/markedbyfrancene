export function reorderAdjacentItems<
  T extends { id: string; sort_order: number },
>(items: readonly T[], id: string, direction: 'up' | 'down'): T[] {
  const index = items.findIndex((item) => item.id === id);
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || targetIndex < 0 || targetIndex >= items.length) {
    return [...items];
  }
  const next = [...items];
  const current = next[index];
  const swapped = next[targetIndex];
  next[index] = { ...swapped, sort_order: current.sort_order };
  next[targetIndex] = { ...current, sort_order: swapped.sort_order };
  return next;
}
