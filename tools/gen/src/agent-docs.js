import { recipeIndexLines } from './recipes.js';

export function genDocsStub(comp) {
  return `# ${comp.name}

> Generated from \`spec/components/${comp.id}.json\`. Do not hand-edit.

${comp.summary}

## Canonical HTML

\`\`\`html
${comp.canonicalHtml}
\`\`\`

## Imports

${(comp.imports || []).map((i) => `- \`${i}\``).join('\n')}

## Variants

${Object.entries(comp.variants)
  .map(([k, v]) => `- **${k}** (\`${v.attribute}\`): ${v.values.join(' | ')} (default: ${v.default})`)
  .join('\n')}

## ARIA

- Role: ${comp.aria.role}
${comp.aria.notes.map((n) => `- ${n}`).join('\n')}

## Do

${comp.do.map((d) => `- ${d}`).join('\n')}

## Don't

${comp.dont.map((d) => `- ${d}`).join('\n')}
`;
}

export function genLlmsSection(comp) {
  // Keep compact for agent budgets
  const lines = [
    `## ${comp.name} (\`${comp.className}\`)`,
    '',
    comp.summary,
    '',
    'HTML:',
    '```html',
    comp.canonicalHtml,
    '```',
    '',
    `CSS: ${(comp.imports || []).join(' + ')}`,
    `Variants: ${Object.entries(comp.variants)
      .map(([k, v]) => `${k}=${v.values.join('|')}(default:${v.default})`)
      .join('; ')}`,
    `Sizes: ${comp.sizes.values.join('|')} (default ${comp.sizes.default})`,
    `ARIA: ${comp.aria.role}`,
    `Do: ${comp.do[0]}`,
    `Don't: ${comp.dont[0]}`,
    '',
  ];
  return lines.join('\n');
}

export function genLlmsIndex(components, eras, recipes = []) {
  const lines = [
    '# Era Widgets',
    '',
    'CSS-first, spec-first skins for agents. API: HTML + ew- classes + data-*.',
    'Set data-era on root; reuse HTML across eras.',
    'Load only needed sections; avoid full-library context.',
    '',
    '## Quick start',
    '- CSS: @groovster/css/era-widgets.css',
    '- MCP: recommend | get_component | list_components | validate. list_eras and find_recipe are optional.',
    '- Rules: generated/rules/era-widgets.mdc',
    '',
    '## Eras (cards: generated/llms/era-<id>.card.txt)',
    ...eras.map((e) => `- ${e.id}: ${e.identity.oneLiner}`),
    '',
    '## Fidelity & ornament',
    '- Bands: `whisper|standard|costume` (costume default; `default`/`signature` → standard).',
    '- Costume heroes use `.ew-hero__stage` and `.ew-hero__panel`; see era cards.',
    '',
    '## Components (files: generated/llms/<id>.md)',
    `${components.map((c) => c.id).join(', ')}.`,
    '',
    ...recipeIndexLines(recipes),
    '## Rules',
    '- Prefer native elements. Zero attrs = defaults. Glow ≠ contrast.',
    '- Published CSS/JS must import nothing.',
    '',
  ];
  return lines.join('\n');
}

export function genEraCard(era) {
  return era.card.lines.join('\n') + '\n';
}

export function mcpDefaultReply(comp) {
  // Budget the *real* compact MCP get_component payload (same shape as the server).
  const cssImport = `@groovster/css/${comp.id}.css`;
  const payload = {
    version: '0.1.0-alpha.0',
    name: comp.id,
    html: comp.canonicalHtml,
    css: `import "${cssImport}";`,
    a11y: comp.aria.notes[0],
  };
  return JSON.stringify(payload);
}

