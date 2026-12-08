/**
 * Original drawings for the reference applications.
 * Run: node scripts/reference-art.mjs
 * These are flat compositions made for this repo. They are not album covers,
 * product photos, or editorial illustrations from anywhere else.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function svg(body) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${body}</svg>\n`;
}

function wide(body) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">${body}</svg>\n`;
}

function write(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

const covers = {
  'sill-salt': svg(`
    <rect width="400" height="400" fill="#efe4cf"/>
    <rect x="70" y="36" width="250" height="210" fill="#d5e4ea" stroke="#3e3428" stroke-width="8"/>
    <path d="M70 150 H320" stroke="#3e3428" stroke-width="6"/>
    <path d="M195 36 V246" stroke="#3e3428" stroke-width="6"/>
    <rect x="40" y="246" width="320" height="28" fill="#c4a06a" stroke="#3e3428" stroke-width="6"/>
    <ellipse cx="210" cy="300" rx="78" ry="28" fill="#f7f1e4" stroke="#6a4632" stroke-width="8"/>
    <path d="M140 300 Q210 250 280 300" fill="#fbf7ee" stroke="#6a4632" stroke-width="8"/>
    <g fill="#f4f7f8">
      <circle cx="188" cy="286" r="3"/><circle cx="204" cy="278" r="2.5"/><circle cx="220" cy="288" r="3"/>
      <circle cx="198" cy="270" r="2"/><circle cx="232" cy="276" r="2"/><circle cx="176" cy="292" r="2"/>
    </g>
    <rect x="40" y="340" width="90" height="10" fill="#972d56"/>
  `),
  'third-tread': svg(`
    <rect width="400" height="400" fill="#24312c"/>
    <rect x="36" y="70" width="328" height="36" fill="#e7d3ad"/>
    <rect x="36" y="150" width="280" height="36" fill="#e7d3ad"/>
    <rect x="36" y="230" width="328" height="48" fill="#e07a3d"/>
    <rect x="36" y="322" width="220" height="36" fill="#8ea897"/>
    <circle cx="318" cy="246" r="10" fill="#24312c"/>
  `),
  'after-the-kiln': svg(`
    <rect width="400" height="400" fill="#1c120e"/>
    <path d="M70 310 V180 Q70 70 200 70 Q330 70 330 180 V310 Z" fill="#c4552a"/>
    <path d="M110 310 V190 Q110 112 200 112 Q290 112 290 190 V310 Z" fill="#f0c27a"/>
    <path d="M150 310 V210 Q150 160 200 160 Q250 160 250 210 V310 Z" fill="#fff4d2"/>
    <g stroke="#1c120e" stroke-width="6">
      <path d="M70 230 H330"/><path d="M70 270 H330"/><path d="M120 180 V310"/><path d="M200 112 V310"/><path d="M280 180 V310"/>
    </g>
  `),
  'harbor-shift': svg(`
    <rect width="400" height="400" fill="#142033"/>
    <circle cx="292" cy="92" r="42" fill="#f3e6c4"/>
    <rect x="48" y="250" width="16" height="70" fill="#d7c39a"/>
    <circle cx="56" cy="242" r="10" fill="#e7b84a"/>
    <g fill="none" stroke="#8eb8c9" stroke-width="8">
      <path d="M20 300 H380"/><path d="M40 330 H360"/><path d="M20 360 H380"/>
    </g>
    <path d="M150 292 L210 250 L270 292 Z" fill="#1d4c5a"/>
  `),
  'window-river': svg(`
    <rect width="400" height="400" fill="#e6efe6"/>
    <rect x="78" y="36" width="150" height="250" fill="none" stroke="#1f3a34" stroke-width="14"/>
    <path d="M153 36 V286" stroke="#1f3a34" stroke-width="8"/>
    <path d="M78 150 H228" stroke="#1f3a34" stroke-width="8"/>
    <path d="M20 320 C80 290 120 350 180 320 S280 290 380 330" fill="none" stroke="#3d7a78" stroke-width="16"/>
    <path d="M20 352 C90 330 130 380 200 352 S300 324 390 360" fill="none" stroke="#1f3a34" stroke-width="8"/>
  `),
  'proof-of-weather': svg(`
    <rect width="400" height="400" fill="#e7dfd0"/>
    <circle cx="200" cy="210" r="120" fill="#f7f1e4" stroke="#2c3330" stroke-width="10"/>
    <circle cx="200" cy="210" r="8" fill="#2c3330"/>
    <path d="M200 210 L248 132" stroke="#9c3b2e" stroke-width="8" stroke-linecap="square"/>
    <path d="M90 96 Q130 60 180 88 Q150 120 100 124 Z" fill="#8aa0b2"/>
    <path d="M230 70 Q280 40 320 86 Q270 110 236 100 Z" fill="#6e8494"/>
    <g stroke="#2c3330" stroke-width="4">
      <path d="M200 104 V118"/><path d="M200 302 V316"/><path d="M94 210 H108"/><path d="M292 210 H306"/>
    </g>
  `),
  'rooms-we-keep': svg(`
    <rect width="400" height="400" fill="#f4efe6"/>
    <rect x="48" y="48" width="304" height="304" fill="none" stroke="#1d1a17" stroke-width="10"/>
    <rect x="48" y="190" width="304" height="10" fill="#1d1a17"/>
    <rect x="190" y="48" width="10" height="304" fill="#1d1a17"/>
    <rect x="78" y="78" width="70" height="70" fill="#e7a04a"/>
    <rect x="230" y="230" width="86" height="70" fill="none" stroke="#1d1a17" stroke-width="8"/>
    <circle cx="300" cy="120" r="28" fill="none" stroke="#1d1a17" stroke-width="8"/>
  `),
  'late-shelf': svg(`
    <rect width="400" height="400" fill="#24182b"/>
    <rect x="40" y="110" width="320" height="14" fill="#d8c4a0"/>
    <rect x="40" y="210" width="320" height="14" fill="#d8c4a0"/>
    <rect x="40" y="310" width="320" height="14" fill="#d8c4a0"/>
    <circle cx="90" cy="78" r="28" fill="#e85d4c"/>
    <rect x="150" y="48" width="46" height="62" fill="#3db8b0"/>
    <rect x="230" y="70" width="80" height="40" fill="#f2d05a"/>
    <circle cx="110" cy="176" r="24" fill="#f2d05a"/>
    <rect x="180" y="150" width="36" height="60" fill="#e85d4c"/>
    <rect x="250" y="168" width="70" height="42" fill="#7a6a90"/>
    <rect x="70" y="250" width="90" height="60" fill="#3db8b0"/>
    <circle cx="230" cy="278" r="26" fill="#e85d4c"/>
    <rect x="280" y="246" width="40" height="64" fill="#f2d05a"/>
  `),
};

const products = {
  'sill-bowl': svg(`
    <rect width="400" height="400" fill="#f3ecdf"/>
    <ellipse cx="200" cy="250" rx="110" ry="36" fill="#efe6d4" stroke="#6a4632" stroke-width="8"/>
    <path d="M90 250 Q200 150 310 250" fill="#fbf7ef" stroke="#6a4632" stroke-width="8"/>
    <path d="M120 230 Q200 190 280 230" fill="none" stroke="#c4552a" stroke-width="8"/>
    <ellipse cx="200" cy="292" rx="70" ry="12" fill="#e7d3b0"/>
  `),
  'cedar-lamp': svg(`
    <rect width="400" height="400" fill="#f6f1e6"/>
    <path d="M150 70 H250 L280 210 H120 Z" fill="#f3e2b0" stroke="#3e3428" stroke-width="8"/>
    <rect x="188" y="210" width="24" height="90" fill="#8d5a32"/>
    <rect x="140" y="300" width="120" height="16" fill="#c4a06a" stroke="#3e3428" stroke-width="6"/>
    <circle cx="200" cy="130" r="16" fill="#e7b84a"/>
  `),
  'river-linen': svg(`
    <rect width="400" height="400" fill="#e7eef0"/>
    <path d="M60 120 H340 V200 H60 Z" fill="#f7f4ee" stroke="#1f3a34" stroke-width="6"/>
    <path d="M80 200 H320 V280 H80 Z" fill="#d5e0ea" stroke="#1f3a34" stroke-width="6"/>
    <path d="M100 280 H300 V340 H100 Z" fill="#1f4d6e" stroke="#1f3a34" stroke-width="6"/>
    <path d="M60 160 H340 M80 240 H320" stroke="#1f3a34" stroke-width="3"/>
  `),
  'proofing-stool': svg(`
    <rect width="400" height="400" fill="#efe6d6"/>
    <rect x="90" y="90" width="220" height="28" rx="6" fill="#c4a06a" stroke="#3e3428" stroke-width="6"/>
    <path d="M120 118 L100 300" stroke="#3e3428" stroke-width="12"/>
    <path d="M280 118 L300 300" stroke="#3e3428" stroke-width="12"/>
    <path d="M150 200 H250" stroke="#8d5a32" stroke-width="10"/>
    <circle cx="100" cy="312" r="12" fill="#3e3428"/>
    <circle cx="300" cy="312" r="12" fill="#3e3428"/>
  `),
  'harbor-mug': svg(`
    <rect width="400" height="400" fill="#e7eef2"/>
    <rect x="70" y="120" width="100" height="130" rx="8" fill="#f7f1e4" stroke="#1d4c5a" stroke-width="8"/>
    <path d="M170 150 H190 Q220 150 220 185 Q220 220 190 220 H170" fill="none" stroke="#1d4c5a" stroke-width="8"/>
    <rect x="210" y="150" width="100" height="120" rx="8" fill="#1d4c5a"/>
    <path d="M310 176 H328 Q354 176 354 206 Q354 236 328 236 H310" fill="none" stroke="#142033" stroke-width="8"/>
  `),
  'night-tray': svg(`
    <rect width="400" height="400" fill="#1c2430"/>
    <ellipse cx="200" cy="210" rx="150" ry="70" fill="#d7c39a" stroke="#f3e6c4" stroke-width="8"/>
    <ellipse cx="200" cy="200" rx="110" ry="42" fill="#1c2430"/>
    <circle cx="150" cy="196" r="10" fill="#e7b84a"/>
    <rect x="190" y="186" width="40" height="18" fill="#8eb8c9"/>
  `),
  ledger: svg(`
    <rect width="400" height="400" fill="#f4efe6"/>
    <rect x="90" y="50" width="220" height="300" fill="#fbf7ef" stroke="#2c3330" stroke-width="8"/>
    <rect x="90" y="50" width="28" height="300" fill="#9c3b2e"/>
    <g stroke="#8aa0b2" stroke-width="3">
      <path d="M140 100 H280"/><path d="M140 130 H280"/><path d="M140 160 H280"/><path d="M140 190 H260"/><path d="M140 220 H280"/><path d="M140 250 H240"/>
    </g>
  `),
  'stair-rod': svg(`
    <rect width="400" height="400" fill="#efe8dc"/>
    <rect x="40" y="184" width="320" height="28" rx="14" fill="#c4a06a" stroke="#3e3428" stroke-width="6"/>
    <circle cx="54" cy="198" r="26" fill="#e7b84a" stroke="#3e3428" stroke-width="6"/>
    <circle cx="346" cy="198" r="26" fill="#3e3428"/>
    <circle cx="346" cy="198" r="10" fill="#e7b84a"/>
  `),
};

const spots = {
  'salt-sill': wide(`
    <rect width="800" height="480" fill="#efe4cf"/>
    <rect x="80" y="40" width="360" height="280" fill="#d5e4ea" stroke="#3e3428" stroke-width="10"/>
    <path d="M80 180 H440 M260 40 V320" stroke="#3e3428" stroke-width="8"/>
    <rect x="40" y="320" width="720" height="36" fill="#c4a06a"/>
    <ellipse cx="560" cy="360" rx="90" ry="28" fill="#fbf7ef" stroke="#6a4632" stroke-width="8"/>
    <path d="M480 360 Q560 300 640 360" fill="#fbf7ef" stroke="#6a4632" stroke-width="8"/>
  `),
  'printer-window': wide(`
    <rect width="800" height="480" fill="#e7efe8"/>
    <rect x="60" y="40" width="220" height="360" fill="none" stroke="#1f3a34" stroke-width="16"/>
    <path d="M60 200 H280 M160 40 V400" stroke="#1f3a34" stroke-width="8"/>
    <rect x="360" y="80" width="360" height="28" fill="#1f3a34"/>
    <rect x="360" y="130" width="300" height="16" fill="#3d7a78"/>
    <rect x="360" y="170" width="340" height="16" fill="#1f3a34"/>
    <rect x="360" y="210" width="220" height="16" fill="#3d7a78"/>
    <rect x="360" y="280" width="180" height="80" fill="#f7f1e4" stroke="#1f3a34" stroke-width="6"/>
  `),
  platform: wide(`
    <rect width="800" height="480" fill="#142033"/>
    <rect x="0" y="300" width="800" height="180" fill="#1d3344"/>
    <rect x="80" y="80" width="28" height="220" fill="#d7c39a"/>
    <circle cx="94" cy="70" r="16" fill="#e7b84a"/>
    <rect x="220" y="150" width="360" height="150" fill="#0e1824" stroke="#8eb8c9" stroke-width="8"/>
    <path d="M240 250 H540" stroke="#e7b84a" stroke-width="6"/>
    <circle cx="640" cy="90" r="36" fill="#f3e6c4"/>
  `),
  'weather-ledger': wide(`
    <rect width="800" height="480" fill="#e7dfd0"/>
    <circle cx="180" cy="220" r="120" fill="#f7f1e4" stroke="#2c3330" stroke-width="10"/>
    <path d="M180 220 L230 150" stroke="#9c3b2e" stroke-width="8"/>
    <rect x="380" y="70" width="320" height="340" fill="#fbf7ef" stroke="#2c3330" stroke-width="8"/>
    <rect x="380" y="70" width="36" height="340" fill="#9c3b2e"/>
    <g stroke="#8aa0b2" stroke-width="4">
      <path d="M440 130 H660"/><path d="M440 170 H660"/><path d="M440 210 H620"/><path d="M440 250 H660"/><path d="M440 290 H580"/>
    </g>
  `),
  souvenir: wide(`
    <rect width="800" height="480" fill="#f4efe6"/>
    <rect x="80" y="60" width="280" height="360" fill="none" stroke="#1d1a17" stroke-width="10"/>
    <rect x="120" y="110" width="200" height="120" fill="#e7a04a"/>
    <circle cx="520" cy="220" r="90" fill="none" stroke="#9c3b2e" stroke-width="12"/>
    <path d="M470 220 H570 M520 170 V270" stroke="#9c3b2e" stroke-width="8"/>
    <rect x="430" y="340" width="220" height="16" fill="#1d1a17"/>
  `),
  'third-tread-spot': wide(`
    <rect width="800" height="480" fill="#24312c"/>
    <rect x="60" y="70" width="680" height="40" fill="#e7d3ad"/>
    <rect x="60" y="160" width="560" height="40" fill="#e7d3ad"/>
    <rect x="60" y="250" width="680" height="56" fill="#e07a3d"/>
    <rect x="60" y="360" width="420" height="40" fill="#8ea897"/>
  `),
};

const waxDir = path.join(root, 'demos/apps/waxroom/assets');
const shopDir = path.join(root, 'demos/apps/vitrine/assets');
const magDir = path.join(root, 'demos/apps/quarto/assets');
for (const [name, contents] of Object.entries(covers)) write(path.join(waxDir, `${name}.svg`), contents);
for (const [name, contents] of Object.entries(products)) write(path.join(shopDir, `${name}.svg`), contents);
for (const [name, contents] of Object.entries(spots)) write(path.join(magDir, `${name}.svg`), contents);
console.log(`reference art: ${Object.keys(covers).length + Object.keys(products).length + Object.keys(spots).length} drawings`);
