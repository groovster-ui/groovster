import fs from 'node:fs';
import path from 'node:path';

export const REVIEW_PAIR = 2;
export const REVIEW_CAP = 48;

export function parsePlateName(filename, stem, eraIds) {
  const base = filename.replace(/\.[^.]+$/, '');
  if (/(^|-)390($|-)/.test(base)) return null;
  if (base !== stem && !base.startsWith(`${stem}-`)) return null;
  let rest = base === stem ? '' : base.slice(stem.length + 1);
  let mode = '';
  if (rest.endsWith('-light')) { mode = 'light'; rest = rest.slice(0, -'-light'.length); }
  else if (rest.endsWith('-dark')) { mode = 'dark'; rest = rest.slice(0, -'-dark'.length); }
  else if (rest === 'light' || rest === 'dark') { mode = rest; rest = ''; }
  if (rest && eraIds.length && !eraIds.includes(rest)) return null;
  return { era: rest, mode };
}

export function chooseReviewPlates(files, stem, eraIds, authoredEra) {
  const parsed = [];
  for (const file of files) {
    const plate = parsePlateName(path.basename(file), stem, eraIds);
    if (!plate) continue;
    parsed.push({ file, era: plate.era, mode: plate.mode });
  }
  const byEra = new Map();
  for (const plate of parsed) {
    if (!plate.mode) continue;
    const bucket = byEra.get(plate.era) || {};
    if (!bucket[plate.mode]) bucket[plate.mode] = plate;
    byEra.set(plate.era, bucket);
  }
  const preferred = [authoredEra, ...[...byEra.keys()].filter(Boolean).sort()];
  for (const era of preferred) {
    const bucket = byEra.get(era);
    if (bucket?.light && bucket?.dark) return [bucket.light, bucket.dark];
  }
  return parsed.slice(0, REVIEW_PAIR);
}

export function baselineFiles(root, id) {
  const dir = path.dirname(id);
  const folders = [path.join(root, path.dirname(dir), 'baselines'), path.join(root, dir, 'baselines')];
  const files = [];
  for (const folder of folders) {
    if (!fs.existsSync(folder)) continue;
    for (const file of fs.readdirSync(folder)) {
      if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
      files.push(path.join(folder, file));
    }
  }
  return files;
}

export function demoStem(id) {
  const dir = path.dirname(id);
  return path.basename(id) === 'index.html' ? path.basename(dir) : path.basename(id, '.html');
}

export function findThumbnail(root, id, era) {
  const name = demoStem(id);
  const files = baselineFiles(root, id).filter((source) => {
    const file = path.basename(source);
    return !/390/.test(file) && (file === name || file.startsWith(`${name}-`) || file.startsWith(`${name}.`));
  });
  if (!files.length) return null;
  const prefer = [`${name}-${era}-light.`, `${name}-light.`, `${name}-${era}.`];
  for (const stem of prefer) {
    const hit = files.find((file) => path.basename(file).startsWith(stem));
    if (hit) return hit;
  }
  return files.sort()[0];
}

export function thumbPublic(id, source) {
  const ext = path.extname(source).toLowerCase() || '.jpg';
  const name = `${id.replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}${ext}`;
  return { name, url: `/playground/thumbs/${name}` };
}
