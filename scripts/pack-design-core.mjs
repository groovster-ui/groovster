import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadEraCatalog } from '../design/catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

// The exported core is generated from the canonical sources, not a second
// manually maintained catalog. No components, build tools or demos are copied.
export function packDesignCore(destination, source = root) {
  const out = path.resolve(destination);
  fs.mkdirSync(out); // Fail rather than overwrite an existing installation.
  const write = (relative, content) => {
    const target = path.join(out, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };
  const copy = relative => write(relative, fs.readFileSync(path.join(source, relative)));
  for (const relative of [
    'LICENSE', 'design/catalog.mjs', 'scripts/design-language.mjs',
    'scripts/portable-tokens.mjs', 'scripts/export-design-context.mjs',
    'skills/groovster/design-language.json', 'skills/groovster/platforms.md'
  ]) copy(relative);
  const skill = fs.readFileSync(path.join(source, 'skills/groovster/SKILL.md'), 'utf8');
  write('skills/groovster/SKILL.md', skill.split('## Optional legacy web references')[0].trim() + '\n');
  for (const era of loadEraCatalog(source)) {
    const { id, name, aliases, identity, fonts, axes, neverDo, modes, dialects, fidelity } = era;
    const projection = { id, name, aliases, identity, fonts, axes, neverDo, modes, dialects, fidelity: { bands: fidelity.bands.map(({ id, description }) => ({ id, description })) } };
    write(`spec/eras/${id}/era.spec.json`, JSON.stringify(projection, null, 2) + '\n');
    for (const mode of modes) for (const tier of [1, 2]) {
      const relative = `spec/tokens/tier${tier}/${id}.${mode}.tokens.json`;
      const tokenSource = JSON.parse(fs.readFileSync(path.join(source, relative), 'utf8'));
      delete tokenSource.$schema; // Schema is a source authoring tool, not a consumer dependency.
      write(relative, JSON.stringify(tokenSource, null, 2) + '\n');
    }
  }
  write('README.md', '# Groovster standalone design core\n\nUse Node 20+ without installing packages.\n\n`node scripts/export-design-context.mjs --list`\n\n`node scripts/export-design-context.mjs --era deco --profile compact`\n\nRead skills/groovster/SKILL.md for the autonomous design workflow. The bundle contains artistic guidance and base semantic tokens, not component implementations or bundled font binaries.\n');
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string' } } });
  if (!values.out) throw new Error('Usage: node scripts/pack-design-core.mjs --out NEW_DIRECTORY');
  console.log(packDesignCore(values.out));
}
