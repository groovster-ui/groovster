import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadEraCatalog } from '../tools/gen/src/era-catalog.js';
import { loadDesignLanguages, selectDesignLanguage } from './design-language.mjs';
import { serveFixtures } from '../tests/helpers/fixture-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const eraSpecs = loadEraCatalog(root);
const catalog = eraSpecs.map(({ id, modes, dialects, fidelity }) => ({
  id, modes, dialects: (dialects ?? []).map((item) => item.id),
  fidelity: fidelity.bands.map((band) => band.id),
}));

async function main() {
  const { values } = parseArgs({ options: {
    help: { type: 'boolean' }, 'design-only': { type: 'boolean' }, list: { type: 'boolean' }, era: { type: 'string' },
    mode: { type: 'string' }, dialect: { type: 'string' }, fidelity: { type: 'string', default: 'costume' },
    viewport: { type: 'string', default: '1280x720' }, out: { type: 'string' },
  } });
  if (values.help) {
    console.log('Usage: pnpm export:era --list\n       pnpm export:era --era ID --out DIR [--mode MODE] [--dialect ID] [--fidelity BAND] [--viewport WIDTHxHEIGHT] [--design-only]');
    return;
  }
  if (values.list) {
    console.log(JSON.stringify(catalog, null, 2));
    return;
  }
  const era = catalog.find(({ id }) => id === values.era);
  if (!era) throw new Error('Choose an era from --list.');
  if (!values.out) throw new Error('--out is required.');
  const mode = values.mode ?? (era.modes.includes('light') ? 'light' : era.modes[0]);
  const { dialect, fidelity } = values;
  if (!era.modes.includes(mode)) throw new Error(`Invalid mode for ${era.id}: ${mode}`);
  if (dialect !== undefined && !era.dialects.includes(dialect)) throw new Error(`Invalid dialect for ${era.id}: ${dialect}`);
  if (!era.fidelity.includes(fidelity)) throw new Error(`Invalid fidelity for ${era.id}: ${fidelity}`);
  const designLanguage = selectDesignLanguage(loadDesignLanguages(root, eraSpecs), eraSpecs.find(item => item.id === era.id), { dialect, fidelity });
  if (values['design-only']) {
    const out = path.resolve(values.out);
    await mkdir(out, { recursive: true });
    await writeFile(path.join(out, 'design.json'), JSON.stringify({ era: era.id, mode, ...designLanguage }, null, 2) + '\n');
    console.log(out);
    return;
  }
  const match = /^(\d{2,4})x(\d{2,4})$/.exec(values.viewport);
  if (!match || match.slice(1).some((value) => +value < 240 || +value > 4096))
    throw new Error('Viewport must be WIDTHxHEIGHT with both dimensions between 240 and 4096.');
  const viewport = { width: +match[1], height: +match[2] };
  const { chromium } = await import('playwright');
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    const server = await serveFixtures(root);
    try {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const origin = `http://127.0.0.1:${server.address().port}`;
      await page.goto(`${origin}/demos/showcase/style-lab.html`);
      await page.locator('#stage[data-ready="true"]').waitFor();
      for (const [id, value] of Object.entries({ era: era.id, mode, dialect: dialect ?? '', fidelity })) {
        await page.selectOption(`#${id}`, value);
      }
      await page.addStyleTag({ content: '.lab { padding: 0; max-width: none; } .lab > :not(#stage) { display: none; }' });
      const data = await page.locator('#stage').evaluate(async (stage) => {
        await document.fonts.ready;
        const style = getComputedStyle(stage);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
        const colors = {};
        const fonts = {};
        for (const name of Array.from(style).sort()) {
          const css = style.getPropertyValue(name).trim();
          if (name.startsWith('--ew-font-') && css) fonts[name] = css;
          if (!name.startsWith('--ew-') || !css || !CSS.supports('color', css)) continue;
          // Context-dependent keywords are not portable standalone colors.
          if (/^(currentcolor|inherit|initial|unset|revert(?:-layer)?)$/i.test(css)) continue;
          // Convert opaque channels separately to avoid premultiplication loss on translucent colors.
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          const alpha = ctx.getImageData(0, 0, 1, 1).data[3];
          ctx.fillStyle = `rgb(from ${css} r g b / 1)`;
          ctx.fillRect(0, 0, 1, 1);
          const bytes = Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
          if (alpha !== 255) bytes.push(alpha);
          colors[name] = { css, srgb: '#' + bytes.map((n) => n.toString(16).padStart(2, '0')).join('') };
        }
        if (!colors['--ew-color-bg-page']) throw new Error('Groovster CSS did not load or page color is missing.');
        const families = new Set(Object.values(fonts).flatMap((stack) => stack.split(',').map(clean)));
        function clean(value) { return value.trim().replace(/^['"]|['"]$/g, '').toLowerCase(); }
        const fontFaces = [];
        function visit(rules, href) {
          for (const rule of rules) {
            if (rule.type === CSSRule.FONT_FACE_RULE) {
              const family = rule.style.getPropertyValue('font-family');
              if (!families.has(clean(family))) continue;
              const sources = Array.from(rule.style.getPropertyValue('src').matchAll(/url\(["']?([^"')]+)["']?\)/g),
                ([, src]) => new URL(src, href).pathname.slice(1));
              if (sources.length) fontFaces.push({
                family, weight: rule.style.getPropertyValue('font-weight') || 'normal',
                style: rule.style.getPropertyValue('font-style') || 'normal', sources,
              });
            } else if (rule.cssRules) visit(rule.cssRules, href);
          }
        }
        for (const sheet of document.styleSheets) if (sheet.href) visit(sheet.cssRules, sheet.href);
        return { colors, fonts, fontFaces };
      });
      const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
      const out = path.resolve(values.out);
      await mkdir(out, { recursive: true });
      await writeFile(path.join(out, 'preview.png'), png);
      await writeFile(path.join(out, 'theme.json'), JSON.stringify({
        version: 1, era: era.id, mode, dialect: dialect ?? null, fidelity, viewport, designLanguage, ...data, preview: 'preview.png',
      }, null, 2) + '\n');
      console.log(out);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
