
import fs from 'node:fs';
import path from 'node:path';
import { SPEC_ROOT } from './paths.js';

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function listJson(dir, pred) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) out.push(...listJson(full, pred));
    else if (pred(full)) out.push(full);
  }
  return out;
}

function loadDir(kind, predicate) {
  const dir = path.join(SPEC_ROOT, kind);
  if (!fs.existsSync(dir)) {
    throw new Error(`Groovster ${kind} specs are missing at ${dir}.`);
  }
  const files = listJson(dir, predicate);
  if (!files.length) {
    throw new Error(`Groovster ${kind} specs directory is empty: ${dir}`);
  }
  return files.map(readJson);
}

// The packaged specification is immutable for a server process. Restart after regeneration.
function freeze(value) {
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) freeze(item);
    Object.freeze(value);
  }
  return value;
}
const memo = new Map();
function catalog(kind, read) {
  if (!memo.has(kind)) memo.set(kind, freeze(read().sort((a, b) => a.id.localeCompare(b.id))));
  return memo.get(kind);
}
export function loadComponents() {
  return catalog('components', () => loadDir('components', (f) => f.endsWith('.json')));
}
export function loadEras() {
  return catalog('eras', () => loadDir('eras', (f) => f.endsWith('era.spec.json')));
}
export function loadRecipes() {
  return catalog('recipes', () => listJson(path.join(SPEC_ROOT, 'recipes'), (f) => f.endsWith('.json')).map(readJson));
}

let componentIndex;
let eraIndex;
export function getComponent(name) {
  if (!componentIndex) {
    componentIndex = new Map();
    for (const c of loadComponents()) {
      for (const key of [c.id, c.name.toLowerCase()]) if (!componentIndex.has(key)) componentIndex.set(key, c);
    }
  }
  const raw = String(name || '').toLowerCase();
  const id = raw.replace(/\s+/g, '-');
  const key = id === 'textfield' || id === 'text_field' ? 'text-field' : id;
  return componentIndex.get(key) || componentIndex.get(raw) || null;
}
export function getEra(name) {
  if (!eraIndex) {
    eraIndex = new Map(loadEras().map((e) => [e.id, e]));
    for (const e of loadEras()) for (const alias of e.aliases || []) if (!eraIndex.has(alias)) eraIndex.set(alias, e);
    for (const e of loadEras()) if (!eraIndex.has(e.name.toLowerCase())) eraIndex.set(e.name.toLowerCase(), e);
  }
  return eraIndex.get(String(name || '').toLowerCase()) || null;
}

export function eraCard(era) {
  return (era.card?.lines || []).join('\n');
}
