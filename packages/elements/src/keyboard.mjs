/** Shared index movement for roving-focus widgets. Inlined at build time. */
export function moveIndex(key, index, length, previousKey, nextKey) {
  if (index < 0 || !length) return -1;
  if (key === previousKey) return (index - 1 + length) % length;
  if (key === nextKey) return (index + 1) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return -1;
}
