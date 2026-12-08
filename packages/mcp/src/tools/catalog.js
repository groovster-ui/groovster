import { eraCard, getComponent, getEra, loadComponents, loadEras } from '../load-spec.js';
import { nearest } from '../suggest.js';
import { pin, eraIds } from './shared.js';

export function listEras({ detail } = {}) {
  const eras = loadEras();
  if (detail === 'full') {
    return pin({
      eras: eras.map((e) => ({
        id: e.id,
        name: e.name,
        oneLiner: e.identity.oneLiner,
        fidelityBand: 'costume',
        bands: ['whisper', 'standard', 'costume'],
        bestFit: e.identity.bestFit,
        dialects: e.dialects || [],
        neverDo: e.neverDo,
      })),
    });
  }
  return pin({
    eras: eras.map((e) => ({
      id: e.id,
      oneLiner: e.identity.oneLiner,
      fidelityBand: 'costume',
      bestFit: (e.identity.bestFit || []).slice(0, 2),
    })),
  });
}

export function getEraSpec({ era, detail } = {}) {
  const e = getEra(era);
  if (!e) {
    return pin({
      error: `Unknown era "${era}"`,
      change: `change era to ${eraIds().join('|')}`,
    });
  }
  const card = eraCard(e);
  if (detail === 'full') {
    return pin({
      id: e.id,
      card,
      axes: e.axes,
      fonts: e.fonts,
      fidelityBand: 'costume',
      bands: (e.fidelity?.bands || []).map((band) => band.id),
      neverDo: e.neverDo,
      dialects: e.dialects || [],
    });
  }
  return pin({
    id: e.id,
    card,
    neverDo: e.neverDo.slice(0, 3),
    fidelityBand: 'costume',
  });
}

export function getComponentTool({ name, era, framework, detail } = {}) {
  const comp = getComponent(name);
  if (!comp) {
    const near = nearest(name, loadComponents().map((component) => component.id), 5);
    return pin({
      error: `Unknown component "${name}"`,
      change: `change name to ${near.join('|')} or call list_components`,
    });
  }
  const eraId = era ? getEra(era)?.id : null;
  const cssImport = `@groovster/css/${comp.id}.css`;
  const eraImport = eraId ? `@groovster/css/eras/${eraId}.css` : '@groovster/css/eras/<era>.css';
  const html =
    eraId && !comp.canonicalHtml.includes('data-era')
      ? `<div data-era="${eraId}">\n${comp.canonicalHtml}\n</div>`
      : comp.canonicalHtml;

  if (framework && framework !== 'html' && detail !== 'full') {
    return pin({
      name: comp.id,
      note: 'Canonical API is HTML. React wrapper available as @groovster/react.',
      html,
      css: [`import "${cssImport}";`, eraId ? `import "${eraImport}";` : `/* set data-era on an ancestor */`],
      a11y: comp.aria.notes[0],
    });
  }

  if (detail === 'full') {
    return pin({
      name: comp.id,
      summary: comp.summary,
      html,
      css: [cssImport, eraImport],
      imports: (comp.imports || []).map((item) => eraId ? item.replace('<era>', eraId) : item),
      variants: comp.variants,
      aria: comp.aria,
      do: comp.do,
      dont: comp.dont,
      keyboard: comp.keyboard,
    });
  }

  return pin({
    name: comp.id,
    html,
    css: `import "${cssImport}";` + (eraId ? ` import "${eraImport}";` : ''),
    a11y: comp.aria.notes[0],
  });
}

export function listComponentsTool({ query } = {}) {
  const components = loadComponents();
  const q = String(query || '').trim().toLowerCase();
  if (!q) return pin({ components: components.map((component) => component.id).join(', ') });
  const terms = q.split(/[^a-z0-9]+/).filter((part) => part.length > 1);
  const ranked = components
    .map((component) => {
      const hay = `${component.id} ${component.name} ${component.summary} ${component.className}`.toLowerCase();
      let hits = 0;
      for (const term of terms) if (hay.includes(term)) hits += 1;
      if (component.id === q || component.className === q || component.className === `ew-${q}`) hits += 5;
      return { component, hits };
    })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.component.id.localeCompare(b.component.id))
    .slice(0, 5);
  return pin({
    query: q,
    matches: ranked.map(({ component }, index) => {
      const row = { id: component.id, className: component.className, summary: component.summary };
      if (index === 0) row.html = component.canonicalHtml;
      return row;
    }),
  });
}
