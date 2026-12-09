import { getOutRoot, outPath } from './paths.js';
import { writeText, rel } from './io.js';

const HEADER = '/* GENERATED FILE — do not edit. Source: spec/. Run: pnpm gen */\n';

export function generateDialectCss(outputs) {
  const css = `${HEADER}@layer era {
  /* mcm-atomic dialects */
  [data-era="mcm-atomic"][data-dialect="mcm"] {
    --ew-structure-surface-radius: 28px;
    --ew-structure-control-radius: 999px;
    --ew-structure-field-radius: 18px;
    --ew-structure-card-ornament-opacity: 0.12;
    --ew-structure-button-shadow: 0 2px 6px color-mix(in oklch, var(--ew-color-fg-default) 12%, transparent);
  }
  [data-era="mcm-atomic"][data-dialect="atomic"] {
    --ew-structure-surface-radius: 16px;
    --ew-structure-control-radius: 999px;
    --ew-structure-field-radius: 12px;
    --ew-structure-card-ornament-opacity: 0.28;
    --ew-structure-button-shadow: 5px 5px 0 0 color-mix(in oklch, var(--ew-color-fg-default) 20%, transparent);
    --ew-structure-card-raised-shadow: 8px 8px 0 0 color-mix(in oklch, var(--ew-color-fg-default) 18%, transparent);
  }

  /* neon dialects */
  [data-era="neon"][data-dialect="synthwave"],
  [data-era="neon"]:not([data-dialect]) {
    /* default night synthwave — tokens already encode this */
  }
  [data-era="neon"][data-dialect="miami"] {
    --ew-color-sky: #102a35;
    --ew-color-panel: #1c3844;
    --ew-color-magenta: #ff9bc7;
    --ew-color-cyan: #82e4df;
    --ew-color-violet: #294653;
    --ew-color-ink: #f4f5f8;
    --ew-color-accent-solid: #ff9bc7;
    --ew-color-accent-fg: #241629;
    --ew-color-field-bg: #142e39;
    --ew-color-border-strong: #82e4df;
    --ew-structure-button-shadow: none;
    --ew-structure-card-ornament-opacity: 0.1;
  }
  [data-era="neon"][data-dialect="miami"][data-mode="light"] {
    --ew-color-sky: oklch(95% 0.03 230);
    --ew-color-panel: oklch(90% 0.04 320);
    --ew-color-magenta: #a52d73;
    --ew-color-cyan: #236e74;
    --ew-color-violet: #b47fa8;
    --ew-color-ink: oklch(22% 0.05 300);
    --ew-color-accent-solid: #a52d73;
    --ew-color-accent-fg: #fff;
    --ew-color-field-bg: #fff9fc;
    --ew-color-bg-page: oklch(95% 0.03 230);
    --ew-color-bg-surface: oklch(90% 0.04 320);
    --ew-color-bg-elevated: oklch(98% 0.02 320);
    --ew-color-fg-default: oklch(22% 0.05 300);
    --ew-color-fg-muted: oklch(40% 0.04 300);
    --ew-color-action-bg: var(--ew-color-accent-solid);
    --ew-color-action-fg: var(--ew-color-accent-fg);
    --ew-color-border-strong: oklch(60% 0.16 340);
    --ew-color-border-subtle: oklch(70% 0.08 210);
    --ew-structure-button-shadow: 0 0 0 1px color-mix(in oklch, var(--ew-color-border-subtle) 70%, transparent);
    --ew-structure-card-ornament-opacity: 0.1;
  }
}
`;
  const out = outPath('packages/css/dist/dialects.css');
  writeText(out, css);
  outputs.push(rel(getOutRoot(), out));
  return out;
}
