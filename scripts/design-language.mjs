import fs from 'node:fs';
import path from 'node:path';
import { loadEraCatalog } from '../design/catalog.mjs';

export function loadDesignLanguages(root, catalog = loadEraCatalog(root)) {
  const source = JSON.parse(fs.readFileSync(path.join(root, 'skills/groovster/design-language.json'), 'utf8'));
  const expected = catalog.map(era => era.id).sort();
  const actual = Object.keys(source.eras ?? {}).sort();
  if (source.version !== 1 || JSON.stringify(expected) !== JSON.stringify(actual))
    throw new Error('Portable design language version or era coverage mismatch');
  for (const key of ['hierarchy', 'density', 'composition', 'accessibility', 'adaptation', 'rhythm', 'restraint', 'validation'])
    if (typeof source.common?.[key] !== 'string' || !source.common[key].trim())
      throw new Error('Missing common design rule: ' + key);
  for (const id of expected)
    for (const key of ['grammar', 'visualVocabulary', 'avoid', 'composition', 'good', 'bad'])
      if (typeof source.eras[id][key] !== 'string' || !source.eras[id][key].trim())
        throw new Error('Missing design rule: ' + id + '/' + key);
  for (const era of catalog) {
    const direction = source.eras[era.id].artDirection;
    for (const key of ['historicalCharacter', 'composition', 'typeAndColor', 'geometryAndMaterial', 'densityAndStates'])
      if (typeof direction?.[key] !== 'string' || !direction[key].trim())
        throw new Error('Missing art direction: ' + era.id + '/' + key);
    const declared = (era.dialects ?? []).map(d => d.id).sort();
    const authored = Object.keys(source.dialects?.[era.id] ?? {}).sort();
    if (JSON.stringify(declared) !== JSON.stringify(authored))
      throw new Error('Dialect coverage mismatch: ' + era.id);
    for (const id of declared)
      for (const key of ['inherits', 'overrides', 'prohibits'])
        if (typeof source.dialects[era.id][id][key] !== 'string' || !source.dialects[era.id][id][key].trim())
          throw new Error('Missing dialect rule: ' + era.id + '/' + id + '/' + key);
  }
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
    dialect: selectedDialect ? { id: selectedDialect.id, label: selectedDialect.label, description: selectedDialect.description, guidance: source.dialects[era.id][selectedDialect.id], precedence: 'Dialect overrides and prohibitions take precedence over conflicting base artistic guidance. Base token values remain explicitly base-scoped.' } : null
  };
}
