import path from 'node:path';
import { REPO_ROOT } from './paths.js';
import { readJson } from './io.js';
import { flattenTokens } from './tokens-to-css.js';
import { muteBandSel } from './band.js';
import { fontFaceBlock } from './font-assets.js';
import { decoDecoratorCss } from './deco-decorators.js';
import { atomicDecoratorCss } from './atomic-decorators.js';
import { neonDecoratorCss } from './neon-decorators.js';
import { modernistDecoratorCss } from './modernist-decorators.js';
import { nouveauDecoratorCss } from './nouveau-decorators.js';
import { memphisDecoratorCss } from './memphis-decorators.js';
import { groovyDecoratorCss } from './groovy-decorators.js';
import { appEraCss } from './app-era.js';
import { destijlDecoratorCss } from './destijl-decorators.js';
import { additionalEraCss } from './additional-era-decorators.js';
import { craftsDecoratorCss } from './crafts-decorators.js';

const HEADER = '/* GENERATED FILE — do not edit. Source: spec/. Run: pnpm gen */\n';

/** Mute-band selectors (whisper|default|signature) on self or ancestor. */
function muteBandBlock(eraId, decls) {
  return `  ${muteBandSel(eraId)} {
${decls}
  }`;
}

function ornamentVars(kind) {
  switch (kind) {
    case 'chevron':
      return {
        content: '""',
        opacity: '0.35',
        bg: `linear-gradient(135deg, transparent 40%, var(--ew-color-border-strong) 40%, var(--ew-color-border-strong) 45%, transparent 45%) top left no-repeat,
      linear-gradient(225deg, transparent 40%, var(--ew-color-border-strong) 40%, var(--ew-color-border-strong) 45%, transparent 45%) top right no-repeat`,
        size: '28px 14px',
        blend: 'normal',
      };
    case 'scanline':
      return {
        content: '""',
        opacity: '0.18',
        bg: `repeating-linear-gradient(
        to bottom,
        transparent 0 2px,
        color-mix(in oklch, var(--ew-color-fg-default) 35%, transparent) 2px 3px
      ),
      linear-gradient(120deg, transparent 40%, color-mix(in oklch, var(--ew-color-action-bg) 18%, transparent) 50%, transparent 60%)`,
        size: 'auto',
        blend: 'screen',
      };
    default:
      return { content: 'none', opacity: '0', bg: 'none', size: 'auto', blend: 'normal' };
  }
}

function structureVars(structure) {
  const b = structure.button;
  const c = structure.card;
  const orn = ornamentVars(c.ornament || 'none');
  const lines = [
    `    --ew-structure-control-radius: ${structure.controlRadius};`,
    `    --ew-structure-surface-radius: ${structure.surfaceRadius};`,
    `    --ew-structure-button-border-width: ${b.borderWidth};`,
    `    --ew-structure-button-border-style: ${b.borderStyle};`,
    `    --ew-structure-button-letter-spacing: ${b.letterSpacing};`,
    `    --ew-structure-button-text-transform: ${b.textTransform};`,
    `    --ew-structure-button-font-weight: ${b.fontWeight};`,
    `    --ew-structure-button-shadow: ${b.shadow};`,
    `    --ew-structure-button-clip: ${b.clipPath};`,
    `    --ew-structure-button-padding-x: ${b.paddingX || '16px'};`,
    `    --ew-structure-button-padding-y: ${b.paddingY || '8px'};`,
    `    --ew-structure-button-bevel: ${b.bevel || 'none'};`,
    `    --ew-structure-card-border-width: ${c.borderWidth};`,
    `    --ew-structure-card-border-style: ${c.borderStyle};`,
    `    --ew-structure-card-shadow: ${c.shadow};`,
    `    --ew-structure-card-raised-shadow: ${c.raisedShadow || c.shadow};`,
    `    --ew-structure-card-clip: ${c.clipPath};`,
    `    --ew-structure-card-padding: ${c.padding};`,
    `    --ew-structure-card-title-tracking: ${c.titleTracking || '0'};`,
    `    --ew-structure-card-header-rule-display: ${c.headerRule ? 'block' : 'none'};`,
    `    --ew-structure-card-header-rule: linear-gradient(90deg, transparent, var(--ew-color-border-strong), transparent);`,
    `    --ew-structure-card-ornament-content: ${orn.content};`,
    `    --ew-structure-card-ornament-opacity: ${orn.opacity};`,
    `    --ew-structure-card-ornament-bg: ${orn.bg};`,
    `    --ew-structure-card-ornament-size: ${orn.size};`,
    `    --ew-structure-card-ornament-blend: ${orn.blend};`,
    `    --ew-structure-field-border-width: ${structure.field?.borderWidth || '1px'};`,
    `    --ew-structure-field-border-style: ${structure.field?.borderStyle || 'solid'};`,
    `    --ew-structure-field-radius: ${structure.field?.radius || structure.controlRadius};`,
    `    --ew-structure-dialog-border-width: ${structure.dialog?.borderWidth || '1px'};`,
    `    --ew-structure-dialog-border-style: ${structure.dialog?.borderStyle || 'solid'};`,
    `    --ew-structure-dialog-radius: ${structure.dialog?.radius || structure.surfaceRadius};`,
    `    --ew-structure-dialog-shadow: ${structure.dialog?.shadow || 'var(--ew-elevation-dialog)'};`,
    `    --ew-structure-dialog-clip: ${structure.dialog?.clipPath || 'none'};`,
    `    --ew-structure-tabs-indicator-height: ${structure.tabs?.indicatorHeight || '2px'};`,
    `    --ew-structure-tabs-indicator-style: ${structure.tabs?.indicatorStyle || 'solid'};`,
    `    --ew-structure-tabs-radius: ${structure.tabs?.radius || '0px'};`,
    `    --ew-structure-switch-track-radius: ${structure.switch?.trackRadius || '999px'};`,
    `    --ew-structure-switch-thumb-radius: ${structure.switch?.thumbRadius || '999px'};`,
    `    --ew-structure-switch-shadow: ${structure.switch?.shadow || 'none'};`,
    `    --ew-structure-tooltip-radius: ${structure.tooltip?.radius || structure.controlRadius};`,
    `    --ew-structure-tooltip-shadow: ${structure.tooltip?.shadow || 'none'};`,
    `    --ew-structure-tooltip-padding: ${structure.tooltip?.padding || '6px 8px'};`,
    `    --ew-structure-slider-track-height: ${structure.slider?.trackHeight || '6px'};`,
    `    --ew-structure-slider-thumb-size: ${structure.slider?.thumbSize || '16px'};`,
    `    --ew-structure-slider-track-radius: ${structure.slider?.trackRadius || '999px'};`,
  ];
  return lines;
}

/** Drop `--token: var(--token)` cycles. Tier-2 `color.danger.fg` aliases the tier-1 name and would erase the literal. */
function withoutSelfReference(vars) {
  return vars.filter((line) => {
    const match = line.match(/--([a-z0-9-]+):\s*var\(--([a-z0-9-]+)\)\s*;/i);
    return !(match && match[1] === match[2]);
  });
}

function tokenFileFor(era, tierDir, mode) {
  const match = era.tokenFiles.find(
    (f) => f.includes(`/${tierDir}/`) && f.includes(`.${mode}.`)
  );
  if (!match) {
    throw new Error(`Missing ${tierDir} ${mode} token file for era ${era.id}`);
  }
  return path.join(REPO_ROOT, ...match.split('/'));
}

/** Declare a repeated data-URI once on the era root. Selective era files keep the art. */
function shareRepeatedSvg(css, eraId) {
  const needle = 'url("data:image/svg+xml,';
  const found = [];
  let cursor = 0;
  while (cursor < css.length) {
    const at = css.indexOf(needle, cursor);
    if (at < 0) break;
    const end = css.indexOf('")', at + needle.length);
    if (end < 0) break;
    found.push(css.slice(at, end + 2));
    cursor = end + 2;
  }
  const counts = new Map();
  for (const url of found) counts.set(url, (counts.get(url) || 0) + 1);
  const repeated = [...counts.entries()]
    .filter(([url, count]) => count >= 2 && url.length > 180)
    .sort((a, b) => b[0].length - a[0].length);
  if (!repeated.length) return css;
  let next = css;
  const decls = [];
  repeated.forEach(([url], index) => {
    const name = `--ew-shared-svg-${index + 1}`;
    next = next.replaceAll(url, `var(${name})`);
    decls.push(`  ${name}: ${url};`);
  });
  const block = `/* Repeated SVG ornaments, declared once and inherited. */\n[data-era="${eraId}"] {\n${decls.join('\n')}\n}\n`;
  const layerAt = next.indexOf('@layer');
  if (layerAt < 0) return block + next;
  return `${next.slice(0, layerAt)}${block}${next.slice(layerAt)}`;
}

export function genEraCss(era) {
  const faces = fontFaceBlock(era);
  const blocks = [HEADER];
  if (faces) blocks.push(faces);
  blocks.push(`@layer tokens {`);
  for (const mode of era.modes) {
    const t1 = readJson(tokenFileFor(era, 'tier1', mode));
    const t2 = readJson(tokenFileFor(era, 'tier2', mode));
    const vars = withoutSelfReference([...flattenTokens(t1), ...flattenTokens(t2)]);
    // Neon defaults to dark (synthwave night) when data-mode is absent; other eras default to light.
    const defaultMode = era.id === 'neon' ? 'dark' : 'light';
    const selector =
      mode === defaultMode
        ? `[data-era="${era.id}"], [data-era="${era.id}"][data-mode="${mode}"]`
        : `[data-era="${era.id}"][data-mode="${mode}"]`;
    blocks.push(`  ${selector} {`);
    blocks.push(`    --ew-era: ${era.id};`);
    blocks.push(`    --ew-mode: ${mode};`);
    blocks.push(...vars);
    // Spec fonts fill gaps when tier1 tokens omit font.* (Deco historically did).
    const hasFont = vars.some((v) => v.includes('--ew-font-display'));
    if (era.fonts && !hasFont) {
      const quote = (name) => (String(name).includes(' ') ? `"${name}"` : name);
      blocks.push(`    --ew-font-display: ${quote(era.fonts.display)}, "Bodoni Moda", serif;`);
      blocks.push(`    --ew-font-body: ${quote(era.fonts.body)}, Futura, system-ui, sans-serif;`);
      if (era.fonts.mono) {
        blocks.push(`    --ew-font-mono: ${quote(era.fonts.mono)}, ui-monospace, monospace;`);
      }
    }
    blocks.push(`    color: var(--ew-color-fg-default);`);
    blocks.push(`    background: var(--ew-color-bg-page);`);
    blocks.push(`    font-family: var(--ew-font-body, system-ui, sans-serif);`);
    blocks.push(`  }`);
  }
  blocks.push(`}`);

  blocks.push(`@layer era {`);
  blocks.push(`  [data-era="${era.id}"] {`);
  blocks.push(`    --ew-fidelity-default: ${era.fidelity.recommended.default};`);
  if (era.structure) {
    blocks.push(...structureVars(era.structure));
  }
  blocks.push(`  }`);

  // Mute bands (whisper|default|signature) on self OR ancestor opt down from costume default
  blocks.push(
    muteBandBlock(
      era.id,
      `    --ew-structure-card-ornament-opacity: 0;
    --ew-structure-button-clip: none;
    --ew-structure-card-clip: none;
    --ew-structure-button-shadow: none;
    --ew-structure-card-raised-shadow: var(--ew-elevation-1, none);`
    )
  );
  blocks.push(`}`);
  // Decorators layer: era-specific chrome that changes structure beyond variables
  blocks.push(`@layer decorators {`);
  if (era.id === 'deco') {
    blocks.push(decoDecoratorCss());
  } else if (era.id === 'mcm-atomic') {
    blocks.push(atomicDecoratorCss());
  } else if (era.id === 'neon') {
    blocks.push(neonDecoratorCss());
  } else if (era.id === 'art-nouveau') {
    blocks.push(nouveauDecoratorCss());
  } else if (era.id === 'swiss' || era.id === 'bauhaus') {
    blocks.push(modernistDecoratorCss(era.id));
  } else if (era.id === 'neutral') {
    blocks.push(`  [data-era="neutral"] .ew-checkbox__box { border-radius: 4px; }
  [data-era="neutral"] .ew-button {
    border-radius: var(--ew-structure-control-radius, 8px);
  }
  [data-era="neutral"] .ew-card {
    border-radius: var(--ew-structure-surface-radius, 12px);
  }
  [data-era="neutral"] .ew-tooltip__tip {
    border-radius: var(--ew-structure-tooltip-radius, 6px);
    box-shadow: var(--ew-structure-tooltip-shadow, none);
  }
  [data-era="neutral"] .ew-slider__control::-webkit-slider-runnable-track,
  [data-era="neutral"] .ew-slider__control::-moz-range-track {
    height: var(--ew-structure-slider-track-height, 6px);
  }
  /* Off-state switch: knob + track edge ≥3:1 against the card surface */
  [data-era="neutral"] .ew-switch__track {
    border: 2px solid var(--ew-color-border-strong);
  }
  [data-era="neutral"] .ew-switch__control:not(:checked) + .ew-switch__track .ew-switch__thumb {
    background: var(--ew-color-fg-default);
  }
`);
  } else if (era.id === 'memphis') {
    blocks.push(memphisDecoratorCss());
  } else if (era.id === 'groovy') {
    blocks.push(groovyDecoratorCss());
  }
  blocks.push(appEraCss(era.id));
  blocks.push(additionalEraCss(era.id));
  if (era.id === 'de-stijl') blocks.push(destijlDecoratorCss());
  if (era.id === 'arts-and-crafts') blocks.push(craftsDecoratorCss());
  blocks.push(`}`);
  return shareRepeatedSvg(blocks.join('\n') + '\n', era.id);
}

