import { costumeSel, muteBandSel } from '../band.js';
import { palette, scope } from './shared.js';

export function victorianCss(id) {
  const e = scope(id);
  const parlor = scope(id, 'parlor');
  const costumeHero = costumeSel(id, ':not([data-dialect="parlor"]) .ew-hero');
  const costumePanel = costumeSel(id, ':not([data-dialect="parlor"]) .ew-hero__panel');
  const quietHero = muteBandSel(id, ' .ew-hero');
  const quietCopy = muteBandSel(id, ' :is(.ew-hero__title,.ew-hero__subtitle)');
  const quietPanel = muteBandSel(id, ' .ew-hero__panel');
  const quietRule = muteBandSel(id, ' .ew-ornament-divider[data-variant="ornament"]');
  return [
    '  '+e+' { --ew-vic-line: #6B4F1E; }',
    '  '+e+'[data-mode="dark"] { --ew-vic-line: #E6D0A0; }',
    '  '+e+' .ew-hero { display: block; min-height: 0; padding: clamp(28px, 5vw, 56px); background: var(--ew-color-bg-page); border: 0; text-align: start; }',
    '  '+e+' :is(.ew-hero__stage,.ew-hero__backdrop) { display: none; }',
    '  '+e+' .ew-hero__panel { position: relative; background: var(--ew-color-bg-surface); padding: clamp(28px, 5vw, 64px) clamp(20px, 4vw, 56px); }',
    '  '+costumeHero+' { text-align: center; }',
    '  '+costumePanel+' { border: 1px solid var(--ew-vic-line); box-shadow: inset 0 0 0 7px var(--ew-color-bg-surface), inset 0 0 0 8px var(--ew-vic-line); background-image: linear-gradient(var(--ew-color-fg-default),var(--ew-color-fg-default)),linear-gradient(var(--ew-color-fg-default),var(--ew-color-fg-default)),linear-gradient(var(--ew-color-fg-default),var(--ew-color-fg-default)),linear-gradient(var(--ew-color-fg-default),var(--ew-color-fg-default)); background-size: 14px 14px; background-position: -1px -1px, calc(100% + 1px) -1px, -1px calc(100% + 1px), calc(100% + 1px) calc(100% + 1px); background-repeat: no-repeat; }',
    '  '+e+' .ew-hero__title { font-family: var(--ew-font-display); font-weight: 600; font-size: clamp(2.6rem, 6vw, 5rem); line-height: 0.95; letter-spacing: -0.02em; margin-inline: auto; max-width: 16ch; }',
    '  '+e+' .ew-hero__subtitle { max-width: 38ch; margin-inline: auto; }',
    '  '+e+' .ew-hero__eyebrow { letter-spacing: 0.18em; text-transform: uppercase; }',
    '  '+e+' :is(.ew-card,.ew-dialog,.ew-stat,.ew-sheet,.ew-media-card) { border-radius: 0; box-shadow: none; }',
    '  '+e+' :is(.ew-button,.ew-icon-button,.ew-text-field__control,.ew-textarea__control,.ew-select__control,.ew-select__trigger,.ew-badge,.ew-chip) { border-radius: 0; }',
    '  '+e+' :is(.ew-card__header,.ew-dialog__header) { border-block-end: 1px solid var(--ew-vic-line); }',
    '  '+e+' :is(.ew-card__title,.ew-card__header h3,.ew-section-heading,.ew-stat__value) { font-family: var(--ew-font-display); font-weight: 600; }',
    '  '+e+' .ew-ornament-divider[data-variant="ornament"] { height: 10px; border: 0; background: linear-gradient(var(--ew-vic-line),var(--ew-vic-line)) center / 100% 1px no-repeat, linear-gradient(var(--ew-vic-line),var(--ew-vic-line)) center / 10px 10px no-repeat; }',
    '  '+quietHero+' { text-align: start; }',
    '  '+quietCopy+' { margin-inline: 0; }',
    '  '+quietPanel+' { border: 0; box-shadow: none; background-image: none; }',
    '  '+quietRule+' { height: 1px; background: var(--ew-color-border-subtle); }',
    '  '+parlor+' .ew-hero { text-align: start; }',
    '  '+parlor+' :is(.ew-hero__title,.ew-hero__subtitle) { margin: 0 0 .6em; text-align: start; }',
    '  '+parlor+' .ew-hero__panel { border: 1px solid var(--ew-color-border-strong); box-shadow: none; background-image: none; padding: clamp(24px,4vw,48px); }',
    '  '+parlor+' .ew-ornament-divider[data-variant="ornament"] { height: 1px; background: var(--ew-color-border-strong); }',
    '  '+palette(parlor, ['#1E3F36', '#FBF7F0'], ['#C9D5CC', '#1C1214']).trim(),
    '  @media (max-width: 620px) { '+e+' .ew-hero { padding: 16px; } '+e+' .ew-hero__panel { padding: 24px 16px; } }',
  ].join('\n');
}
