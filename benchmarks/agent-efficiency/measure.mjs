/**
 * Deterministic agent-efficiency measurements.
 *
 * heuristicTokens comes from tools/eval/src/agents.js countTokens.
 * That is a wordpiece heuristic, not a model tokenizer.
 * This file does not call a model.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { countTokens } from '../../tools/eval/src/agents.js';
import { TOOL_DEFS, getComponentTool, recommendTool } from '../../packages/mcp/src/tools.js';
import { validateMarkup } from '../../packages/mcp/src/validate.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const BRIEFS = [
  {
    id: 'marketing',
    kind: 'Marketing website',
    prompt:
      'Build a marketing landing page for a fictional headphone brand. Include a hero, three claims, two quotes, and a sign-up field. It does not sell anything.',
    recipe: 'marketing',
  },
  {
    id: 'dashboard',
    kind: 'Enterprise dashboard',
    prompt:
      'Build an enterprise dashboard for a fictional logistics company. Show four figures, a filter, and a table of lanes. The figures are fictional.',
    recipe: 'dashboard',
  },
  {
    id: 'commerce',
    kind: 'E-commerce store',
    prompt:
      'Build an e-commerce store for fictional ceramics. Include filters, a product grid, a cart count, and a checkout dialog that charges nothing.',
    recipe: 'commerce',
  },
  {
    id: 'booking',
    kind: 'Booking application',
    prompt:
      'Build a booking application for a hotel. Show the rooms and a reservation request that does not hold a room.',
    recipe: 'hospitality',
  },
  {
    id: 'messaging',
    kind: 'Messaging interface',
    prompt:
      'Build a messaging interface where a fictional team reads a transcript and writes a reply. Nothing is sent over a network.',
    recipe: 'chat',
  },
  {
    id: 'editorial',
    kind: 'Editorial publication',
    prompt:
      'Build an editorial publication, a magazine issue with a masthead, a lead essay, department stories, and a newsletter form.',
    recipe: 'editorial',
  },
];

function read(rel) {
  const file = path.join(repo, rel);
  if (!fs.existsSync(file)) throw new Error(`missing benchmark input ${rel}`);
  return fs.readFileSync(file, 'utf8');
}

function loadRecipe(id) {
  return JSON.parse(read(`spec/recipes/${id}.json`));
}

function part(file) {
  const text = read(file);
  return { file, text };
}

function totals(parts) {
  let chars = 0;
  let bytes = 0;
  let heuristicTokens = 0;
  for (const item of parts) {
    chars += item.text.length;
    bytes += Buffer.byteLength(item.text);
    heuristicTokens += countTokens(item.text);
  }
  return {
    chars,
    bytes,
    heuristicTokens,
    files: parts.filter((item) => item.file).map((item) => item.file),
    labels: parts.map((item) => item.file || item.label),
  };
}

function skillParts(recipe) {
  const skill = part('benchmarks/agent-efficiency/legacy-skill.md');
  const cardPath = `skills/groovster/references/${recipe.id}.md`;
  const card = part(cardPath);
  const parts = [skill];
  if (skill.text.includes('references/recipes.txt')) parts.push(part('skills/groovster/references/recipes.txt'));
  parts.push(card);
  const skipAnatomy = /Do not open anatomy\.md/.test(card.text) || /do not open `anatomy\.md`/i.test(skill.text);
  const wantsAnatomy = /references\/anatomy\.md/.test(skill.text) || /Anatomy: references\/anatomy\.md/.test(card.text);
  if (wantsAnatomy && !skipAnatomy) parts.push(part('skills/groovster/references/anatomy.md'));
  if (/references\/llms\/<(id|component)>\.md/.test(skill.text) || /references\/llms\/<(id|component)>\.md/.test(card.text)) {
    for (const id of recipe.components.required) parts.push(part(`skills/groovster/references/llms/${id}.md`));
  }
  if (/hero\.md/.test(card.text) && recipe.fidelity.page !== 'whisper') {
    parts.push(part('skills/groovster/references/hero.md'));
  }
  return parts;
}

function docsParts(recipe) {
  const card = part(`generated/llms/recipe-${recipe.id}.card.txt`);
  const parts = [part('llms.txt'), card];
  if (/Anatomy: references\/anatomy\.md/.test(card.text) && !/Do not open anatomy\.md/.test(card.text)) {
    parts.push(part('skills/groovster/references/anatomy.md'));
  }
  if (/llms\/<(id|component)>\.md/.test(card.text)) {
    for (const id of recipe.components.required) parts.push(part(`generated/llms/${id}.md`));
  }
  if (/hero\.md/.test(card.text) && recipe.fidelity.page !== 'whisper') {
    parts.push(part('skills/groovster/references/hero.md'));
  }
  return parts;
}

function mcpParts(prompt, recipe) {
  const advice = recommendTool({ description: prompt });
  const calls = [{ label: 'recommend', text: JSON.stringify(advice) }];
  const era = advice.era;
  for (const id of recipe.components.required) {
    calls.push({ label: `get_component:${id}`, text: JSON.stringify(getComponentTool({ name: id, era })) });
  }
  const files = [];
  const brief = advice.recipe;
  if (!brief?.sections || !brief?.layout || !brief?.a11y) {
    files.push(part(`packages/mcp/data/llms/recipe-${recipe.id}.card.txt`));
  }
  if (recipe.fidelity.page !== 'whisper' && !brief?.hero) {
    files.push(part('skills/groovster/references/anatomy.md'));
  }
  return { advice, calls, files };
}

function schemaText() {
  return JSON.stringify(
    TOOL_DEFS.map((tool) => ({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema })),
  );
}

function scoreHtml(html, recipe) {
  const missing = [];
  if ((html.match(/<h1\b/gi) || []).length !== 1) missing.push('one h1');
  for (const attr of ['data-era', 'data-mode', 'data-fidelity-band']) {
    if (!html.includes(attr)) missing.push(attr);
  }
  for (const section of recipe.sections.required) {
    if (!html.includes(`id="${section.id}"`)) missing.push(`#${section.id}`);
  }
  for (const id of recipe.components.required) {
    const spec = JSON.parse(read(`spec/components/${id}.json`));
    if (!html.includes(spec.className)) missing.push(spec.className);
  }
  if (/https?:\/\//.test(html)) missing.push('remote URL');
  if (/tailwind|react/i.test(html)) missing.push('foreign runtime');
  if (/outline\s*:\s*none/i.test(html)) missing.push('outline:none');
  const validated = validateMarkup(html, recipe.demo.era, { recipe: recipe.id });
  return {
    pass: missing.length === 0 && validated.pass,
    missing,
    validateFixes: validated.fixes,
    chars: html.length,
    bytes: Buffer.byteLength(html),
  };
}

function linkedCss(html, htmlPath) {
  const hrefs = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((match) => match[1]);
  const files = [];
  let bytes = 0;
  for (const href of hrefs) {
    const abs = path.resolve(path.dirname(path.join(repo, htmlPath)), href);
    const rel = path.relative(repo, abs);
    if (!fs.existsSync(abs)) {
      files.push({ href, missing: true });
      continue;
    }
    const size = fs.statSync(abs).size;
    bytes += size;
    files.push({ href: rel, bytes: size, gzip: zlib.gzipSync(fs.readFileSync(abs)).length });
  }
  return { files, bytes };
}

export function measure() {
  const schema = schemaText();
  const schemaPart = { label: 'mcp-tool-schema', text: schema };
  const briefs = BRIEFS.map((brief) => {
    const recipe = loadRecipe(brief.recipe);
    const plain = { label: 'plain-instruction', text: `Use semantic HTML and CSS. No component library.\n${brief.prompt}` };
    const tailwind = {
      label: 'tailwind-instruction',
      text: `Use semantic HTML and Tailwind utility classes. Tailwind's documentation is not in this repository; pretrained utility knowledge is not measured.\n${brief.prompt}`,
    };
    const skill = skillParts(recipe);
    const docs = docsParts(recipe);
    const mcp = mcpParts(brief.prompt, recipe);
    const skillText = skill[0].text;
    const skillMcpFiles = /Do not also read the recipe file/.test(skillText) ? [skill[0]] : skill;
    const demoPath = recipe.demo?.path;
    const demoHtml = demoPath && fs.existsSync(path.join(repo, demoPath)) ? read(demoPath) : null;
    return {
      id: brief.id,
      kind: brief.kind,
      prompt: brief.prompt,
      recipe: brief.recipe,
      route: {
        recipe: mcp.advice.recipe?.id || null,
        era: mcp.advice.era,
        fidelityBand: mcp.advice.fidelityBand,
        measured: true,
      },
      conditions: {
        html: { ...totals([plain]), toolCalls: 0, note: 'Library context is the one-line instruction. Pretrained HTML knowledge is not measured.' },
        tailwind: { ...totals([tailwind]), toolCalls: 0, note: 'Tailwind docs are not vendored. Pretrained utility knowledge is not measured.' },
        docs: { ...totals(docs), toolCalls: 0, note: 'llms.txt, the recipe card, and the component files the card names.' },
        skill: { ...totals(skill), toolCalls: 0, note: 'Files the skill and the recipe card tell the agent to read.' },
        mcp: {
          ...totals([schemaPart, ...mcp.files, ...mcp.calls]),
          toolCalls: mcp.calls.length,
          note: 'Tool schema once, recommend, and get_component for each required widget. Extra files only when the brief omits layout or hero HTML.',
        },
        skillMcp: {
          ...totals([...skillMcpFiles, schemaPart, ...mcp.files, ...mcp.calls]),
          toolCalls: mcp.calls.length,
          note: 'Skill text plus MCP replies. The recipe file is omitted when the skill says not to read it again.',
        },
      },
      referenceDemo: demoHtml
        ? { path: demoPath, ...scoreHtml(demoHtml, recipe), css: linkedCss(demoHtml, demoPath) }
        : { path: demoPath || null, pass: null, note: 'No reference HTML for this recipe.' },
    };
  });

  const bundlePath = path.join(repo, 'packages/css/dist/era-widgets.css');
  const bundle = fs.readFileSync(bundlePath);
  const selectiveNames = ['base.css', 'button.css', 'card.css', 'text-field.css', 'link.css', 'alert.css', 'eras/swiss.css'];
  const selective = Buffer.concat(selectiveNames.map((name) => fs.readFileSync(path.join(repo, 'packages/css/dist', name))));

  return {
    labels: {
      chars: 'measured UTF-16 code units, String length',
      bytes: 'measured UTF-8 bytes',
      heuristicTokens: 'tools/eval/src/agents.js countTokens. Not a model tokenizer and not chars/4.',
      visualQuality: 'not scored',
      liveAgents: 'not invoked by this function',
    },
    css: {
      fullBundleBytes: bundle.length,
      fullBundleGzip: zlib.gzipSync(bundle).length,
      selectiveSwissMarketingBytes: selective.length,
      selectiveSwissMarketingGzip: zlib.gzipSync(selective).length,
      selectiveFiles: selectiveNames,
      note: 'Reference demos link the full bundle because they switch eras. A fixed era can link base, used components, and one era file.',
    },
    briefs,
  };
}

function printReport(report) {
  const lines = [
    '# Agent efficiency',
    '',
    report.labels.heuristicTokens,
    `Full CSS ${report.css.fullBundleBytes} bytes, gzip ${report.css.fullBundleGzip}. Selective Swiss marketing CSS ${report.css.selectiveSwissMarketingBytes} bytes, gzip ${report.css.selectiveSwissMarketingGzip}.`,
    '',
    '| Brief | Route | Skill bytes | Docs bytes | MCP bytes | Skill+MCP bytes | Demo bytes |',
    '|---|---|---:|---:|---:|---:|---:|',
  ];
  for (const brief of report.briefs) {
    const c = brief.conditions;
    lines.push(
      `| ${brief.kind} | ${brief.route.recipe || 'none'} / ${brief.route.era} / ${brief.route.fidelityBand} | ${c.skill.bytes} | ${c.docs.bytes} | ${c.mcp.bytes} | ${c.skillMcp.bytes} | ${brief.referenceDemo.bytes ?? '—'} |`,
    );
  }
  return lines.join('\n');
}

const invoked = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) {
  const report = measure();
  const outDir = path.join(repo, 'benchmarks/agent-efficiency/results');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'after.json'), `${JSON.stringify(report, null, 2)}\n`);
  const text = printReport(report);
  fs.writeFileSync(path.join(outDir, 'after.md'), `${text}\n`);
  console.log(text);
}
