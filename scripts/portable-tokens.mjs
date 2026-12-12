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

// Convert literal OKLCH colors to an 8-bit sRGB fallback. This uses the
// standard OKLab matrices; out-of-gamut channels are clipped and disclosed.
// It deliberately does not evaluate color-mix(), gradients or arbitrary CSS.
export function oklchToSrgb(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/^oklch\(\s*(\d*\.?\d+)(%)?\s+(\d*\.?\d+)\s+(-?\d*\.?\d+)(?:deg)?\s*\)$/i);
  if (!match) return null;
  const L = Number(match[1]) / (match[2] ? 100 : 1);
  const C = Number(match[3]);
  const H = Number(match[4]) * Math.PI / 180;
  if (L < 0 || L > 1 || C < 0 || ![L, C, H].every(Number.isFinite)) return null;
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ];
  const clipped = linear.some(channel => channel < -1e-7 || channel > 1 + 1e-7);
  const hex = linear.map(channel => {
    const bounded = Math.max(0, Math.min(1, channel));
    const srgb = bounded <= 0.0031308 ? 12.92 * bounded : 1.055 * bounded ** (1 / 2.4) - 0.055;
    return Math.round(srgb * 255).toString(16).padStart(2, '0');
  }).join('');
  return { value: '#' + hex, conversion: { raw: value, method: 'oklch-to-srgb-8bit', clipped } };
}

export function resolveBaseTokens(tier1, tier2) {
  const raw = flattenTokens(tier1);
  const semantic = flattenTokens(tier2);
  const resolved = {};
  const unsupported = {};
  const conversions = {};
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
    if (isPortable(token.$type, value)) return { value };
    if (token.$type === 'color') {
      const converted = oklchToSrgb(value);
      if (converted) return converted;
    }
    return { reason: 'unsupported-expression-or-type' };
  }
  for (const [key, token] of semantic) {
    const result = resolve(token);
    if ('value' in result) {
      resolved[key] = result.value;
      if (result.conversion) conversions[key] = result.conversion;
    }
    else unsupported[key] = { raw: token.$value, reason: result.reason };
  }
  return { scope: 'base-era-mode', resolved, unsupported, conversions };
}
