// Resolve the portable subset of canonical tokens without a browser.
// CSS expressions are explicitly retained as unsupported, not guessed.
export function flattenTokens(tree) {
  const flat = new Map();
  function visit(node, path) {
    if (!node || typeof node !== 'object') return;
    if (Object.hasOwn(node, '$value')) {
      flat.set(path, node);
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$') || (path === '' && key === 'meta')) continue;
      visit(child, path ? path + '.' + key : key);
    }
  }
  visit(tree, '');
  return flat;
}

function isPortable(type, value) {
  if (type === 'color') return typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value) && [4,5,7,9].includes(value.length);
  if (type === 'dimension') return typeof value === 'number' || (typeof value === 'string' && /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|pt|em|rem|%)?$/.test(value));
  if (type === 'fontFamily') return typeof value === 'string' || (Array.isArray(value) && value.every(v => typeof v === 'string'));
  if (type === 'number') return typeof value === 'number';
  return false;
}

export function resolveBaseTokens(tier1, tier2) {
  const raw = flattenTokens(tier1);
  const semantic = flattenTokens(tier2);
  const resolved = {};
  const unsupported = {};
  function resolve(token, seen = new Set()) {
    const value = token.$value;
    const ref = typeof value === 'string' && value.match(/^\{([^{}]+)\}$/);
    if (ref) {
      const key = ref[1];
      // Semantic references are defined against tier 1. Prefer it even when
      // a semantic path happens to share the same name.
      if (seen.has(key)) return { reason: 'cyclic-reference' };
      const target = raw.get(key) ?? semantic.get(key);
      if (!target) return { reason: 'missing-reference' };
      if (target.$type !== token.$type) return { reason: 'type-mismatch' };
      return resolve(target, new Set([...seen, key]));
    }
    return isPortable(token.$type, value) ? { value } : { reason: 'unsupported-expression-or-type' };
  }
  for (const [key, token] of semantic) {
    const result = resolve(token);
    if ('value' in result) resolved[key] = result.value;
    else unsupported[key] = { raw: token.$value, reason: result.reason };
  }
  return { scope: 'base-era-mode', resolved, unsupported };
}
