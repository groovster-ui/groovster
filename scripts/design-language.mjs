import fs from 'node:fs';
import path from 'node:path';
import { loadEraCatalog } from '../tools/gen/src/era-catalog.js';

export function loadDesignLanguages(root, catalog = loadEraCatalog(root)) {
  const source = JSON.parse(fs.readFileSync(path.join(root, 'skills/groovster/design-language.json'), 'utf8'));
  const expected = catalog.map(era => era.id).sort();
  const actual = Object.keys(source.eras ?? {}).sort();
  if (source.version !== 1 || JSON.stringify(expected) !== JSON.stringify(actual))
    throw new Error('Portable design language version or era coverage mismatch');
  for (const key of ['hierarchy', 'density', 'composition', 'accessibility', 'adaptation'])
    if (typeof source.common?.[key] !== 'string' || !source.common[key].trim())
      throw new Error('Missing common design rule: ' + key);
  for (const id of expected)
    for (const key of ['grammar', 'visualVocabulary', 'avoid', 'composition', 'good', 'bad'])
      if (typeof source.eras[id][key] !== 'string' || !source.eras[id][key].trim())
        throw new Error('Missing design rule: ' + id + '/' + key);
  return source;
}

export function selectDesignLanguage(source, era, { dialect, fidelity }) {
  const band = era.fidelity.bands.find(item => item.id === fidelity);
  const selectedDialect = dialect == null ? null : era.dialects?.find(item => item.id === dialect);
  if (!band || (dialect != null && !selectedDialect)) throw new Error('Invalid design language selection');
  return {
    version: source.version,
    common: source.common,
    guidance: source.eras[era.id],
    identity: era.identity,
    fonts: era.fonts,
    axes: era.axes,
    neverDo: era.neverDo,
    fidelity: { id: band.id, description: band.description },
    dialect: selectedDialect ? { id: selectedDialect.id, label: selectedDialect.label, description: selectedDialect.description } : null
  };
}
