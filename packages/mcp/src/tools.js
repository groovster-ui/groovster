
import fs from 'node:fs';
import path from 'node:path';
import { DATA_ROOT, VERSION } from './paths.js';
import { eraCard, getComponent, getEra, loadComponents, loadEras, loadRecipes } from './load-spec.js';
import { nearest } from './suggest.js';
import { validateMarkup } from './validate.js';

const REGISTRY_BASE = (process.env.GROOVSTER_REGISTRY_URL || 'https://groovsterui.com/r').replace(/\/$/, '');

function pin(payload) {
  return { version: VERSION, ...payload };
}

function eraIds() {
  return loadEras().map((e) => e.id);
}

function hardWidgetScript(compId) {
  const map = {
    tabs: 'ew-tabs.js',
    select: 'ew-select.js',
    menu: 'ew-menu.js',
    popover: 'ew-popover.js',
    tooltip: 'ew-tooltip.js',
    toast: 'ew-toast.js',
    slider: 'ew-slider.js',
  };
  return map[compId] || null;
}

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

export function installTool({ name, target } = {}) {
  const tgt = (target || 'npm').toLowerCase();
  const comp = name ? getComponent(name) : null;
  const lines = [];
  const script = comp ? hardWidgetScript(comp.id) : null;
  if (tgt === 'registry' || tgt === 'shadcn') {
    const id = comp ? comp.id : 'button';
    lines.push(`npx shadcn@latest add ${REGISTRY_BASE}/${id}.json`);
    lines.push(`Registry base: ${REGISTRY_BASE} (override with GROOVSTER_REGISTRY_URL).`);
  } else if (tgt === 'copy' || tgt === 'copy-in') {
    lines.push('Copy packages/css/dist/era-widgets.css into your project.');
    lines.push('Copy packages/css/dist/fonts with that file. The bundle loads ./fonts/*.woff2.');
    if (script) {
      lines.push(
        'Copy packages/elements/dist/era-elements.js (required bundle for hard widgets) and load via <script src="…/era-elements.js">.'
      );
      lines.push(`Optional per-widget file: packages/elements/dist/${script}`);
    } else if (!comp) {
      lines.push('For hard widgets copy packages/elements/dist/era-elements.js.');
    }
    lines.push('Use canonical HTML from get_component; set data-era on a root.');
  } else {
    // Default/npm: packages are unpublished alpha — pack from the checkout (no registry install).
    lines.push('From a checkout: node scripts/install-app.mjs --into <project> --example vanilla');
    lines.push('The command packs the CSS and elements tarballs and installs them in that project. It does not publish and does not install globally.');
    lines.push('Keep packages/css/dist/fonts beside the stylesheet. The bundle loads ./fonts/*.woff2.');
    lines.push(
      'Packages are unpublished alpha — copy or link from the Groovster repo (no published registry package yet).'
    );
    lines.push(
      'Link or copy packages/css/dist/era-widgets.css → node_modules/@groovster/css/dist/era-widgets.css'
    );
    lines.push(
      'Link CSS: <link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />'
    );
    if (script) {
      lines.push(
        'Link or copy packages/elements/dist/era-elements.js → node_modules/@groovster/elements/dist/era-elements.js (required bundle for hard widgets).'
      );
      lines.push('<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>');
      lines.push(`Optional per-widget file: packages/elements/dist/${script}`);
    } else if (!comp) {
      lines.push(
        'For hard widgets, also link/copy packages/elements/dist/era-elements.js → node_modules/@groovster/elements/dist/era-elements.js'
      );
      lines.push('<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>');
    }
  }
  lines.push(
    'Agent skill: copy skills/groovster into .cursor/skills, .claude/skills, or .agents/skills. See docs/agents.md.',
  );
  return pin({
    target: tgt,
    component: comp?.id || null,
    steps: lines,
  });
}

function keywordHit(text, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, 'i').test(text);
}

function recipeTerms(recipe) {
  const terms = [...(recipe.keywords || [])];
  if (recipe.id && !terms.includes(recipe.id)) terms.push(recipe.id);
  for (const part of String(recipe.name || '').toLowerCase().split(/[^a-z0-9]+/)) {
    if (part.length > 2 && !terms.includes(part)) terms.push(part);
  }
  return terms;
}

function scoreRecipe(recipe, text, { keywordsOnly = false } = {}) {
  const terms = keywordsOnly ? recipe.keywords || [] : recipeTerms(recipe);
  let hits = 0;
  const matched = [];
  for (const word of terms) {
    if (!keywordHit(text, word)) continue;
    hits += 1;
    matched.push(word);
  }
  return { hits, matched, rank: hits * 1000 + (recipe.priority || 0) };
}

function matchRecipe(text) {
  let best = null;
  let bestRank = -1;
  for (const recipe of loadRecipes()) {
    const scored = scoreRecipe(recipe, text, { keywordsOnly: true });
    if (!scored.hits || scored.rank <= bestRank) continue;
    best = recipe;
    bestRank = scored.rank;
  }
  return best;
}

function heroSnippet() {
  const file = path.join(DATA_ROOT, 'llms', 'hero.txt');
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8').trim();
  return text || null;
}

function recipeAdvice(recipe, { full = true } = {}) {
  if (!recipe) return null;
  const brief = {
    id: recipe.id,
    summary: recipe.summary,
    era: recipe.eras.recommended[0],
    fidelity: recipe.fidelity.page,
    card: `data/llms/recipe-${recipe.id}.card.txt`,
  };
  if (!full) return brief;
  const advice = {
    ...brief,
    eras: recipe.eras.recommended,
    sections: recipe.sections.required.map((section) => section.id),
    components: recipe.components.required,
    layout: recipe.layouts.join(' '),
    a11y: recipe.accessibility.join(' '),
    interactions: recipe.interactions.join(' '),
  };
  if (recipe.fidelity.page !== 'whisper') {
    const hero = heroSnippet();
    if (hero) advice.hero = hero;
  }
  return advice;
}

export function findRecipeTool({ query } = {}) {
  const text = String(query || '').toLowerCase();
  const ranked = loadRecipes()
    .map((recipe) => ({ recipe, ...scoreRecipe(recipe, text) }))
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.rank - a.rank || a.recipe.id.localeCompare(b.recipe.id));
  return pin({
    query: text,
    recipes: ranked.map((item, index) => ({
      ...recipeAdvice(item.recipe, { full: index === 0 }),
      rank: item.rank,
      matched: item.matched,
    })),
  });
}

export function recommendTool({ description } = {}) {
  const text = String(description || '').toLowerCase();
  const rules = [
    { test: /(pop[ -]?art|ben-?day|halftone|newsprint|comic print)/, era: 'pop-art', fidelityBand: 'standard', dialect: null },
    { test: /(de[\s-]?stijl|destijl|mondrian|van doesburg|doesburg|rietveld|neoplastic)/, era: 'de-stijl', fidelityBand: 'costume', dialect: null },
    { test: /(constructivist typographic|typographic construction)/, era: 'constructivist', fidelityBand: 'standard', dialect: 'typographic' },
    { test: /(constructivist montage|photomontage)/, era: 'constructivist', fidelityBand: 'standard', dialect: 'montage' },
    { test: /(constructivist spatial|proun)/, era: 'constructivist', fidelityBand: 'standard', dialect: 'spatial' },
    { test: /(constructivist|constructivism|lissitzky|rodchenko|popova|stepanova)/, era: 'constructivist', fidelityBand: 'standard', dialect: 'spatial' },
    { test: /(nordic botanical|scandinavian pop|botanical pop)/, era: 'nordic', fidelityBand: 'standard', dialect: 'botanical-pop' },
    { test: /(nordic minimal|scandinavian minimal)/, era: 'nordic', fidelityBand: 'standard', dialect: 'minimal' },
    { test: /(scandinavian folk)/, era: 'nordic', fidelityBand: 'standard', dialect: 'folk' },
    { test: /(nordic|scandinavian)/, era: 'nordic', fidelityBand: 'standard', dialect: null },
    { test: /(futurist typographic|futurism typography)/, era: 'futurist', fidelityBand: 'standard', dialect: 'typographic' },
    { test: /(futurist aero|aero futurism)/, era: 'futurist', fidelityBand: 'standard', dialect: 'aero' },
    { test: /(futurist|futurism|mechanical poster)/, era: 'futurist', fidelityBand: 'standard', dialect: 'mechanical' },
    { test: /(woodland|storybook|folk illustration)/, era: 'folklore', fidelityBand: 'standard', dialect: 'woodland' },
    { test: /(cottagecore|folklore cottage)/, era: 'folklore', fidelityBand: 'standard', dialect: 'cottage' },
    { test: /(traditional folk|folklore traditional)/, era: 'folklore', fidelityBand: 'standard', dialect: 'traditional' },
    { test: /(folklore)/, era: 'folklore', fidelityBand: 'standard', dialect: null },
    { test: /(organic mid.century|atomic organic)/, era: 'mcm-atomic', fidelityBand: 'standard', dialect: 'organic' },
    { test: /(riviera|vintage travel poster)/, era: 'deco', fidelityBand: 'standard', dialect: 'riviera' },
    { test: /(liquid psychedelic|groovy liquid|psychedelic marbling)/, era: 'groovy', fidelityBand: 'standard', dialect: 'liquid' },
    { test: /(new wave typography|postmodern new wave)/, era: 'memphis', fidelityBand: 'standard', dialect: 'new-wave' },
    { test: /(swiss|international|architecture|museum|editorial[- ]grid)/, era: 'swiss', fidelityBand: 'standard', dialect: null },
    { test: /(victorian parlor|parlor reading)/, era: 'victorian', fidelityBand: 'standard', dialect: 'parlor' },
    { test: /(victorian|gothic revival)/, era: 'victorian', fidelityBand: 'costume', dialect: null },
    { test: /(willow pattern|morris willow|hanging willow)/, era: 'arts-and-crafts', fidelityBand: 'costume', dialect: 'willow' },
    { test: /(kelmscott|craftsman book)/, era: 'arts-and-crafts', fidelityBand: 'standard', dialect: 'book' },
    { test: /(arts and crafts|arts-and-crafts|william morris)/, era: 'arts-and-crafts', fidelityBand: 'costume', dialect: null },
    { test: /(art nouveau|art-nouveau|whiplash)/, era: 'art-nouveau', fidelityBand: 'standard', dialect: null },
    { test: /(bauhaus|design school|furniture|exhibition)/, era: 'bauhaus', fidelityBand: 'standard', dialect: null },
    { test: /(law|legal|luxury|hotel|editorial|finance|brass|jazz)/, era: 'deco', fidelityBand: 'whisper', dialect: null },
    { test: /(synth|neon|game|night|festival|retro.?wave|outrun|cyber)/, era: 'neon', fidelityBand: 'standard', dialect: 'synthwave' },
    { test: /(miami|pastel|day.?glow|vice)/, era: 'neon', fidelityBand: 'standard', dialect: 'miami' },
    { test: /(memphis|confetti|postmodern|squiggle)/, era: 'memphis', fidelityBand: 'standard', dialect: null },
    { test: /(groovy|70s|avocado|disco|funk|psychedelic|sunburst)/, era: 'groovy', fidelityBand: 'standard', dialect: null },
    { test: /(cafe|lifestyle|mid.?century|atomic|playful|product.?stor)/, era: 'mcm-atomic', fidelityBand: 'standard', dialect: 'atomic' },
    { test: /(admin|settings|saas|dashboard|serious|enterprise|default)/, era: 'neutral', fidelityBand: 'whisper', dialect: null },
  ];
  let pick = { era: 'neutral', fidelityBand: 'whisper', dialect: null, reason: 'default quiet system skin' };
  let eraHit = false;
  for (const r of rules) {
    if (r.test.test(text)) {
      pick = { era: r.era, fidelityBand: r.fidelityBand, dialect: r.dialect, reason: `matched /${r.test.source}/` };
      eraHit = true;
      break;
    }
  }
  const recipe = matchRecipe(text);
  if (recipe && !eraHit) {
    pick = {
      era: recipe.eras.recommended[0],
      fidelityBand: recipe.fidelity.page,
      dialect: null,
      reason: `recipe ${recipe.id}`,
    };
  } else if (recipe && eraHit) {
    pick = {
      ...pick,
      fidelityBand: recipe.fidelity.page,
      reason: `${pick.reason}; fidelity ${recipe.id}`,
    };
  }
  const era = getEra(pick.era);
  return pin({
    era: pick.era,
    fidelityBand: pick.fidelityBand,
    dialect: pick.dialect,
    oneLiner: era?.identity?.oneLiner,
    reason: pick.reason,
    recipe: recipeAdvice(recipe),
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

export function validateTool({ markup, era, detail, recipe } = {}) {
  if (typeof markup !== 'string') return pin({ error: 'markup must be a string' });
  if (markup.length > 200000) return pin({ error: 'markup exceeds 200000 characters' });
  return validateMarkup(markup, era, { detail, recipe });
}

export const TOOL_DEFS = [
  {
    name: 'list_eras',
    description: 'List era ids and one-line descriptions. detail=full adds neverDo and bestFit.',
    inputSchema: {
      type: 'object',
      properties: {
        detail: { type: 'string', enum: ['default', 'full'], description: 'full returns neverDo and bestFit' },
      },
    },
  },
  {
    name: 'get_era_spec',
    description: 'Compact era card (10–20 lines) + neverDo. detail=full for axes/fonts.',
    inputSchema: {
      type: 'object',
      required: ['era'],
      properties: {
        era: { type: 'string', description: eraIds().join(' | ') },
        detail: { type: 'string', enum: ['default', 'full'] },
      },
    },
  },
  {
    name: 'list_components',
    description: 'Component ids. Pass query to get one HTML snippet and up to four other names.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Widget name or purpose. Omit to list ids only.' },
      },
    },
  },
  {
    name: 'get_component',
    description: 'Canonical HTML + CSS import for a widget. Small by default.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        era: { type: 'string' },
        framework: { type: 'string', description: 'html (default). react reserved.' },
        detail: { type: 'string', enum: ['default', 'full'] },
      },
    },
  },
  {
    name: 'install',
    description: 'Install packed packages from a checkout, or copy CSS and era-elements.js.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        target: { type: 'string', enum: ['npm', 'registry', 'shadcn', 'copy', 'copy-in'] },
      },
    },
  },
  {
    name: 'recommend',
    description: 'Era, fidelity, and a recipe brief (sections, components, layout, a11y). Hero HTML when the page is not whisper. The card path is optional.',
    inputSchema: {
      type: 'object',
      required: ['description'],
      properties: { description: { type: 'string' } },
    },
  },
  {
    name: 'find_recipe',
    description:
      'Rank recipes. The first hit is a full brief. Later hits are id, era, fidelity, and a card path.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: { type: 'string', description: 'What the site is, in plain language.' },
      },
    },
  },
  {
    name: 'validate',
    description: 'Exact change-X-to-Y fixes. Pass recipe to check required widgets and a single h1.',
    inputSchema: {
      type: 'object',
      required: ['markup'],
      properties: {
        markup: { type: 'string' },
        era: { type: 'string' },
        recipe: { type: 'string', description: 'Recipe id. Checks required components and one h1.' },
        detail: { type: 'string', enum: ['default', 'full'] },
      },
    },
  },
];

export function dispatch(name, args = {}) {
  try {
    switch (name) {
      case 'list_eras':
        return listEras(args);
      case 'list_components':
        return listComponentsTool(args);
      case 'get_era_spec':
        return getEraSpec(args);
      case 'get_component':
        return getComponentTool(args);
      case 'install':
        return installTool(args);
      case 'recommend':
        return recommendTool(args);
      case 'find_recipe':
        return findRecipeTool(args);
      case 'validate':
        return validateTool(args);
      default:
        return pin({
          error: `Unknown tool "${name}"`,
          isError: true,
          change: 'change tool to list_eras|list_components|get_era_spec|get_component|install|recommend|find_recipe|validate',
        });
    }
  } catch (error) {
    return pin({ error: error instanceof Error ? error.message : String(error), isError: true });
  }
}
