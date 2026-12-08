/** Identical @font-face rules survive era concatenation. Keep the first of each. */
export function dedupeExactFontFaces(css) {
  const seen = new Set();
  return css.replace(/@font-face\s*\{[^}]*\}/g, (block) => {
    const key = block.replace(/\s+/g, ' ').trim();
    if (seen.has(key)) return '';
    seen.add(key);
    return block;
  });
}
