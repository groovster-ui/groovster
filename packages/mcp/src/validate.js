/**
 * Spec validate with exact "change X to Y" fixes.
 * Covers all components + optional contrast gate when era is set.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getComponent, getEra, loadComponents, loadEras, loadRecipes } from './load-spec.js';
import { nearest } from './suggest.js';
import { scanMarkup, isWithin } from './markup-tree.js';
import { collectTokenValues, resolveValueAgainst } from './token-resolve.js';
import { SPEC_ROOT, assertInsideSpec, safeId } from './paths.js';

function countClass(nodes, cls) {
  return nodes.filter((node) => node.classes.has(cls)).length;
}

function parseOklch(str) {
  const m = String(str).match(
    /oklch\(\s*([\d.]+)\s*%?\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/i
  );
  if (!m) return null;
  let L = Number(m[1]);
  if (L > 1) L = L / 100;
  return { L, C: Number(m[2]), H: Number(m[3]) };
}

function parseHex(str) {
  const m = String(str).trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

function srgbChannelToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(colorStr) {
  const hex = parseHex(colorStr);
  if (hex) {
    const r = srgbChannelToLinear(hex.r);
    const g = srgbChannelToLinear(hex.g);
    const b = srgbChannelToLinear(hex.b);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const parsed = parseOklch(colorStr);
  if (!parsed) return null;
  const { L, C, H } = parsed;
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = Math.max(0, Math.min(1, +4.0767416621 * l - 3.3077126679 * m + 0.2309699292 * s));
  const g = Math.max(0, Math.min(1, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s));
  const bl = Math.max(0, Math.min(1, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

const COLOR_TOKEN = String.raw`(?:oklch\([^)]+\)|#[0-9a-fA-F]{3,8})`;

function resolveSemantic(map, raw) {
  if (raw == null) return null;
  const resolved = resolveValueAgainst(map, raw);
  if (typeof resolved !== 'string') return null;
  const trimmed = resolved.trim();
  if (/^oklch\(/i.test(trimmed) || parseHex(trimmed)) return trimmed;
  const mix = trimmed.match(
    new RegExp(
      String.raw`color-mix\(\s*in\s+oklch\s*,\s*(${COLOR_TOKEN})\s+([\d.]+)%\s*,\s*(transparent|${COLOR_TOKEN})\s*\)`,
      'i'
    )
  );
  if (mix) {
    const baseHex = parseHex(mix[1]);
    const pct = Number(mix[2]) / 100;
    if (baseHex && mix[3] === 'transparent') return mix[1];
    const otherHex = mix[3] === 'transparent' ? null : parseHex(mix[3]);
    if (baseHex && otherHex) {
      const lerp = (a, b) => Math.round((a * pct + b * (1 - pct)) * 255);
      const toHex = (n) => n.toString(16).padStart(2, '0');
      return `#${toHex(lerp(baseHex.r, otherHex.r))}${toHex(lerp(baseHex.g, otherHex.g))}${toHex(lerp(baseHex.b, otherHex.b))}`;
    }
    const base = parseOklch(mix[1]);
    if (!base) return null;
    if (mix[3] === 'transparent') return `oklch(${(base.L * 100).toFixed(4)}% ${base.C} ${base.H})`;
    const other = parseOklch(mix[3]);
    if (!other) return null;
    const L = base.L * pct + other.L * (1 - pct);
    const C = base.C * pct + other.C * (1 - pct);
    return `oklch(${(L * 100).toFixed(4)}% ${C.toFixed(4)} ${base.H.toFixed(4)})`;
  }
  return null;
}

function contrastCheck(eraId, mode = 'light') {
  try {
    const era = safeId(eraId, 'era');
    const tone = mode === 'dark' ? 'dark' : 'light';
    const t1Path = assertInsideSpec(path.join(SPEC_ROOT, 'tokens', 'tier1', `${era}.${tone}.tokens.json`));
    const t2Path = assertInsideSpec(path.join(SPEC_ROOT, 'tokens', 'tier2', `${era}.${tone}.tokens.json`));
    const t1 = JSON.parse(fs.readFileSync(t1Path, 'utf8'));
    const t2 = JSON.parse(fs.readFileSync(t2Path, 'utf8'));
    const map = collectTokenValues(t1);
    const fg = resolveSemantic(map, t2.color.fg.default.$value);
    const bg = resolveSemantic(map, t2.color.bg.page.$value);
    const lf = relativeLuminance(fg);
    const lb = relativeLuminance(bg);
    if (lf == null || lb == null) return { ok: false, error: 'unresolvable colors' };
    const ratio = (Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05);
    return { ok: ratio >= 4.5, ratio: Number(ratio.toFixed(2)), need: 4.5, mode };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

function componentRules(nodes, push) {
  const comps = loadComponents();
  for (const comp of comps) {
    for (const root of nodes.filter((node) => node.classes.has(comp.className))) {
    const scope = nodes.filter((node) => isWithin(node, root));
    const hasTag = (tag) => scope.some((node) => node.tag === tag);
    const hasAttr = (key, value) => scope.some((node) => value === undefined ? key in node.attrs : node.attrs[key]?.toLowerCase() === value);
    // Shared native preferences
    if (comp.nativeElement === 'button' && root.attrs.role === 'button' && root.tag !== 'button') {
      push(`${comp.name}: non-native button`, `change element to <button type="button" class="${comp.className}">`);
    }
    if (comp.id === 'dialog' && root.tag !== 'dialog') {
      push('ew-dialog not on <dialog>', 'change root to <dialog class="ew-dialog">');
    }
    if (comp.id === 'text-field') {
      if (!hasTag('label')) {
        push('TextField missing label', 'change markup to include <label class="ew-text-field__label" for="…">');
      }
      if (!hasTag('input')) {
        push('TextField missing input', 'change to include <input class="ew-text-field__control">');
      }
    }
    if (comp.id === 'textarea' && !hasTag('textarea')) {
      push('Textarea missing control', 'change to include <textarea class="ew-textarea__control">');
    }
    if (comp.id === 'switch') {
      if (!scope.some((node) => node.tag === 'input' && node.attrs.type?.toLowerCase() === 'checkbox')) {
        push('Switch not native checkbox', 'change control to <input type="checkbox" class="ew-switch__control" role="switch">');
      }
      if (scope.some((node) => node.attrs.role === 'switch' && !('aria-checked' in node.attrs))) {
        push('role=switch missing aria-checked', 'change input to include aria-checked="true|false" synced with checked');
      }
    }
    if (comp.id === 'checkbox' && !scope.some((node) => node.tag === 'input' && node.attrs.type?.toLowerCase() === 'checkbox')) {
      push('Checkbox missing input', 'change to include <input type="checkbox" class="ew-checkbox__control">');
    }
    if (comp.id === 'radio' && !scope.some((node) => node.tag === 'input' && node.attrs.type?.toLowerCase() === 'radio')) {
      push('Radio missing input', 'change to include <input type="radio" class="ew-radio__control">');
    }
    if (comp.id === 'tabs') {
      if (!hasAttr('role', 'tablist')) push('Tabs missing tablist', 'change to include role="tablist"');
      if (!hasAttr('role', 'tab')) push('Tabs missing tab', 'change to add role="tab" buttons');
      if (!hasAttr('role', 'tabpanel')) push('Tabs missing tabpanel', 'change to add role="tabpanel"');
    }
    if (comp.id === 'select' && !hasTag('select') && !hasAttr('role', 'combobox')) {
      push('Select missing native or combobox', 'change to include <select class="ew-select__control"> (enhanced by ew-select)');
    }
    if (comp.id === 'menu' && !hasAttr('role', 'menu')) {
      push('Menu missing role=menu', 'change panel to role="menu" with role="menuitem" children');
    }
    if (comp.id === 'slider' && !scope.some((node) => node.tag === 'input' && node.attrs.type?.toLowerCase() === 'range')) {
      push('Slider missing range input', 'change to include <input type="range" class="ew-slider__control">');
    }
    if (comp.id === 'accordion' && !hasTag('details')) {
      push('Accordion missing details', 'change items to <details class="ew-accordion__item"><summary class="ew-accordion__trigger">');
    }
    if (comp.id === 'tree' && !hasAttr('role', 'tree')) {
      push('Tree missing role=tree', 'change the root to role="tree" with role="treeitem" children');
    }
    if (comp.id === 'combobox' && !hasAttr('role', 'combobox')) {
      push('Combobox missing input', 'change to include <input class="ew-combobox__control" role="combobox">');
    }
    if (comp.id === 'number-field' && !scope.some((node) => node.tag === 'input' && node.attrs.type?.toLowerCase() === 'number')) {
      push('Number field missing input', 'change to include <input type="number" class="ew-number-field__control">');
    }
    if (comp.id === 'file-drop' && !scope.some((node) => node.tag === 'input' && node.attrs.type?.toLowerCase() === 'file')) {
      push('File drop missing input', 'change to include <input type="file" class="ew-file-drop__control">');
    }
    if (comp.id === 'progress' && !hasTag('progress')) {
      push('Progress missing progress', 'change the bar to <progress class="ew-progress__bar">');
    }
    if (comp.id === 'stepper' && !hasTag('ol')) {
      push('Stepper missing list', 'change the root to <ol class="ew-stepper">');
    }
    if (comp.id === 'timeline' && !hasTag('ol')) {
      push('Timeline missing list', 'change the root to <ol class="ew-timeline">');
    }
    if (comp.id === 'link' && root.tag !== 'a') {
      push('Link not on <a>', 'change to <a class="ew-link" href="…">');
    }
    if (comp.id === 'breadcrumb' && !hasTag('nav') && !hasAttr('aria-label')) {
      push('Breadcrumb should be in nav', 'change wrapper to <nav class="ew-breadcrumb" aria-label="Breadcrumb">');
    }
    }
  }
}

export function validateMarkup(markup, eraName, opts = {}) {
  const html = markup || '';
  const nodes = scanMarkup(html);
  const detail = opts.detail === 'full';
  const era = eraName ? getEra(eraName) : null;
  const issues = [];
  const push = (problem, change) => issues.push({ problem, change });

  if (eraName && !era) {
    push(
      `Unknown era "${eraName}"`,
      `change era to one of: ${loadEras().map((e) => e.id).join(', ')}`
    );
  }

  if (era) {
    if (!nodes.some((node) => node.attrs['data-era'] === era.id)) {
      push(
        `Missing data-era="${era.id}"`,
        `change wrapping element to include data-era="${era.id}" (keep ew-* classes unchanged)`
      );
    }
    for (const rule of era.neverDo || []) {
      const lower = rule.toLowerCase();
      if (lower.includes('orbitron') && /font-family\s*:\s*['"]?orbitron/i.test(html) && /ew-button|ew-text-field|ew-switch/.test(html)) {
        push('neverDo: Orbitron on controls', 'change button/field/switch font-family to inherit (remove Orbitron from controls)');
      }
      if (lower.includes('cinzel') && /font-family\s*:\s*['"]?cinzel/i.test(html) && /ew-button|ew-text-field|ew-switch/.test(html)) {
        push('neverDo: Cinzel/display on controls', 'change control font-family to inherit / body face; keep Cinzel on titles only');
      }
      if (lower.includes('glow') && /text-shadow:[^;]*0 0/i.test(html) && /<(p|span|label|button)/i.test(html)) {
        push('neverDo: glow used as contrast', 'change text color/background for AA contrast; remove glow as the sole separator');
      }
    }
    // Contrast gate (light + dark semantic fg/bg)
    for (const mode of era.modes || ['light', 'dark']) {
      const c = contrastCheck(era.id, mode);
      if (!c.ok) {
        push(
          `Contrast fail ${era.id}/${mode}` + (c.ratio != null ? ` (${c.ratio}:1)` : ` (${c.error})`),
          `change ${era.id} ${mode} tier-1/2 colors so fg/default on bg/page is ≥ 4.5:1. Do not restyle the page to compensate`
        );
      }
    }
  }

  if (nodes.some((node) => node.attrs.role === 'button' && node.tag !== 'button')) {
    push('div/span used as button', 'change element to <button type="button" class="ew-button">');
  }

  componentRules(nodes, push);

  const known = new Set(['ew-root', 'ew-toast-region', 'ew-hero', 'ew-script', 'ew-orbit']);
  for (const comp of loadComponents()) {
    known.add(comp.className);
    for (const match of String(comp.canonicalHtml || '').matchAll(/class="([^"]+)"/g)) {
      for (const cls of match[1].split(/\s+/)) {
        if (cls.startsWith('ew-') && !cls.includes('__')) known.add(cls);
      }
    }
  }
  for (const node of nodes) {
    for (const cls of node.classes) {
      if (cls.startsWith('ew-') && !cls.includes('__') && !known.has(cls)) {
        const near = nearest(cls, [...known], 3);
        push(`Unknown class ${cls}`, `change ${cls} to ${near.join(' or ')}`);
      }
    }
  }

  if (/outline\s*:\s*none/i.test(html)) {
    push('outline removed', 'remove outline:none so focus stays visible');
  }

  if (opts.recipe) {
    const recipes = loadRecipes();
    const recipe = recipes.find((item) => item.id === opts.recipe);
    if (!recipe) {
      push(
        `Unknown recipe "${opts.recipe}"`,
        `change recipe to ${recipes.map((item) => item.id).join('|')}`
      );
    } else {
      for (const id of recipe.components.required) {
        const comp = getComponent(id);
        if (comp && countClass(nodes, comp.className) < 1) {
          push(`Missing ${comp.className}`, `add ${id}: call get_component name=${id}`);
        }
      }
      const headings = nodes.filter((node) => node.tag === 'h1');
      if (headings.length !== 1) {
        push(`Found ${headings.length} h1 elements`, 'change headings so the page has exactly one h1');
      }
    }
  }

  if (opts.expectComponent) {
    const comp = getComponent(opts.expectComponent);
    if (comp && countClass(nodes, comp.className) < 1) {
      push(`Missing ${comp.className}`, `change markup to include canonical: ${comp.canonicalHtml.split('\n')[0]}`);
    }
  }

  const catalog = loadComponents();

  const pass = issues.length === 0;
  const compact = {
    version: '0.1.0-alpha.0',
    pass,
    era: era?.id || eraName || null,
    componentsCovered: catalog.length,
    fixes: issues.map((i) => i.change),
  };
  if (!pass && issues.length) {
    compact.firstFix = issues[0].change;
  }
  if (detail) {
    return { ...compact, issues };
  }
  return compact;
}
