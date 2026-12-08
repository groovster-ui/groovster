import fs from 'node:fs';
import path from 'node:path';

function textOf(value) {
  return String(value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, ent) => {
      const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
      if (named[ent.toLowerCase()]) return named[ent.toLowerCase()];
      if (ent[0] === '#') {
        const code = ent[1] === 'x' || ent[1] === 'X' ? Number.parseInt(ent.slice(2), 16) : Number.parseInt(ent.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : all;
      }
      return all;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(value, max) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > 80 ? cut.slice(0, space) : cut).trim()}…`;
}

export function authoredFrom(html) {
  const rootTag = html.match(/<[^>]*\bdata-groovster-root\b[^>]*>/i)?.[0]
    || html.match(/<[^>]*\bdata-era="[^"]+"[^>]*>/i)?.[0]
    || '';
  const pick = (name) => rootTag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] || null;
  const eras = [...html.matchAll(/\bdata-era="([^"]+)"/g)].map((match) => match[1]);
  const unique = [...new Set(eras)];
  const era = unique.length > 1 && !html.includes('data-groovster-root') ? null : pick('data-era');
  return {
    era,
    mode: pick('data-mode'),
    fidelity: pick('data-fidelity-band'),
    dialect: pick('data-dialect'),
    density: pick('data-density') || 'comfortable',
    ...(unique.length > 1 ? { eras: unique } : {}),
  };
}

export function scriptBodies(root, id, html) {
  const bodies = [];
  const sources = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]);
  const demoDir = path.dirname(path.join(root, id));
  for (const src of sources) {
    if (!src || src.startsWith('http:') || src.startsWith('https:') || src.startsWith('//')) continue;
    const file = path.resolve(demoDir, src.split('?')[0]);
    const safeRoot = path.resolve(root);
    if (file !== safeRoot && !file.startsWith(`${safeRoot}${path.sep}`)) continue;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) bodies.push(fs.readFileSync(file, 'utf8'));
  }
  for (const match of html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) bodies.push(match[1]);
  return { sources, blob: bodies.join('\n') };
}

function blankControls() {
  return { era: false, mode: false, fidelity: false, dialect: false, density: false, embed: false };
}

function scriptName(src) {
  return src.split('?')[0].split('/').pop();
}

export function detectControls(html, sources, blob) {
  if (sources.some((src) => scriptName(src) === 'style-lab.js')) {
    return { era: 'page', mode: 'page', fidelity: 'page', dialect: 'page', density: 'page', embed: false };
  }
  if (sources.some((src) => scriptName(src) === 'shell.js' || scriptName(src) === 'switch.js')) {
    return { era: 'query', mode: 'query', fidelity: 'query', dialect: 'query', density: 'query', embed: true };
  }
  const controls = blankControls();
  if (/URLSearchParams/.test(blob) && /params\.get\(/.test(blob)) {
    for (const key of ['era', 'mode', 'dialect', 'density']) {
      if (blob.includes(`'${key}'`) || blob.includes(`"${key}"`)) controls[key] = 'query';
    }
    if (['band', 'fidelity'].some((key) => blob.includes(`'${key}'`) || blob.includes(`"${key}"`))) controls.fidelity = 'query';
    if (blob.includes('embed')) controls.embed = true;
  }
  if (controls.era !== 'query' && /data-era-switch|data-skin-mount|data-pick-era|data-skin-era/.test(html)) controls.era = 'page';
  if (controls.mode !== 'query' && /data-mode-switch|data-skin-mode|data-pick-mode|data-set-mode/.test(html)) controls.mode = 'page';
  if (controls.fidelity !== 'query' && /data-band-switch|data-skin-band|data-fidelity/.test(html)) controls.fidelity = 'page';
  if (controls.dialect !== 'query' && /data-dialect-switch/.test(html)) controls.dialect = 'page';
  if (controls.density !== 'query' && /id=["']density["']|data-density-switch/.test(html)) controls.density = 'page';
  return controls;
}

export function chooseTitle(html, id) {
  const title = textOf(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
  const h1 = textOf(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  if (title && !/^(home|index|demo|test)$/i.test(title)) return title;
  if (h1) return h1;
  if (title) return title;
  const parts = id.split('/');
  return parts.at(-1) === 'index.html' ? parts.at(-2) : parts.at(-1).replace(/\.html$/, '');
}

export function chooseDescription(html, title, categoryLabel, authored, eraName) {
  const meta = html.match(/<meta\b[^>]*name=["']description["'][^>]*>/i)?.[0]
    || html.match(/<meta\b[^>]*content=["'][^"']*["'][^>]*name=["']description["'][^>]*>/i)?.[0]
    || '';
  const content = meta.match(/content=["']([^"']*)["']/i)?.[1];
  if (content && textOf(content)) return clip(textOf(content), 180);
  for (const match of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = textOf(match[1]);
    if (text.length > 40) return clip(text, 180);
  }
  const era = authored.era ? ` Authored for ${eraName(authored.era)}.` : '';
  return clip(`${title}. ${categoryLabel}.${era}`, 180);
}
