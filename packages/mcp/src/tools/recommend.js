import fs from 'node:fs';
import path from 'node:path';
import { DATA_ROOT } from '../paths.js';
import { getEra, loadRecipes } from '../load-spec.js';
import { pin } from './shared.js';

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
