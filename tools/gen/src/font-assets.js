import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, getGenCss, getOutRoot } from './paths.js';
import { rel } from './io.js';

/** Map CSS family name → packaged WOFF2 basenames (latin OFL). Bold when the face is used at 600/700. */
const FONT_FILES = {
  Limelight: { 400: 'Limelight-Regular.woff2' },
  Jost: { 400: 'Jost-Regular.woff2', 700: 'Jost-Bold.woff2' },
  'IBM Plex Mono': { 400: 'IBMPlexMono-Regular.woff2', 700: 'IBMPlexMono-Bold.woff2' },
  Orbitron: { 400: 'Orbitron-Regular.woff2', 700: 'Orbitron-Bold.woff2' },
  'Exo 2': { 400: 'Exo2-Regular.woff2', 700: 'Exo2-Bold.woff2' },
  'Share Tech Mono': { 400: 'ShareTechMono-Regular.woff2' },
  Monoton: { 400: 'Monoton-Regular.woff2' },
  'Mr Dafoe': { 400: 'MrDafoe-Regular.woff2' },
  'Josefin Sans': { 400: 'JosefinSans-Regular.woff2', 700: 'JosefinSans-Bold.woff2' },
  'Nunito Sans': { 400: 'NunitoSans-Regular.woff2', 700: 'NunitoSans-Bold.woff2' },
  'Space Mono': { 400: 'SpaceMono-Regular.woff2', 700: 'SpaceMono-Bold.woff2' },
  'Courier Prime': { 400: 'CourierPrime-Regular.woff2' },
  Comfortaa: { 400: 'Comfortaa-Regular.woff2', 700: 'Comfortaa-Bold.woff2' },
  'Spicy Rice': { 400: 'SpicyRice-Regular.woff2' },
  'Lilita One': { 400: 'LilitaOne-Regular.woff2' },
  Mulish: { 400: 'Mulish-Regular.woff2', 700: 'Mulish-Bold.woff2' },
  'Archivo Black': { 400: 'ArchivoBlack-Regular.woff2' },
  Nunito: { 400: 'Nunito-Regular.woff2', 700: 'Nunito-Bold.woff2' },
  'Cormorant Garamond': {
    400: 'CormorantGaramond-Regular.woff2',
    600: 'CormorantGaramond-SemiBold.woff2',
    700: 'CormorantGaramond-Bold.woff2',
    i400: 'CormorantGaramond-Italic.woff2',
  },
  Bellefair: { 400: 'Bellefair-Regular.woff2' },
  'Source Sans 3': { 400: 'SourceSans3-Regular.woff2', 700: 'SourceSans3-Bold.woff2' },
  'Inter Tight': { 400: 'InterTight-Regular.woff2', 700: 'InterTight-Bold.woff2' },
  'Source Code Pro': { 400: 'SourceCodePro-Regular.woff2', 700: 'SourceCodePro-Bold.woff2' },
  'Source Serif 4': { 400: 'SourceSerif4-Regular.woff2', 700: 'SourceSerif4-Bold.woff2' },
  Yellowtail: { 400: 'Yellowtail-Regular.woff2' },
  'League Spartan': { 400: 'LeagueSpartan-Regular.woff2', 700: 'LeagueSpartan-Bold.woff2' },
  'Work Sans': { 400: 'WorkSans-Regular.woff2', 700: 'WorkSans-Bold.woff2' },
  Oswald: { 400: 'Oswald-Regular.woff2', 700: 'Oswald-Bold.woff2' },
};

/**
 * @font-face with shipped WOFF2 (font-display: swap), including bold faces that are used.
 * Paths are relative to dist/eras/*.css; the era-widgets bundle rewrites them.
 */
export function fontFaceBlock(era, { forBundle = false } = {}) {
  if (!era.fonts) return '';
  const families = [era.fonts.display, era.fonts.body, era.fonts.mono].filter(Boolean);
  if (era.id === 'neon') families.push('Monoton', 'Mr Dafoe');
  // Optional font roles work for any era, including independently contributed eras.
  if (era.fonts.script) families.push(era.fonts.script);
  if (era.fonts.displayAlt) families.push(era.fonts.displayAlt);
  const unique = [...new Set(families)];
  const prefix = forBundle ? './fonts/' : '../fonts/';
  return unique
    .flatMap((family) => {
      const files = FONT_FILES[family];
      if (!files) {
        return [`@font-face {
  font-family: "${family}";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: local("${family}");
}`];
      }
      return Object.entries(files).map(([key, file]) => {
        const italic = String(key).startsWith('i');
        const weight = italic ? String(key).slice(1) : key;
        return `@font-face {
  font-family: "${family}";
  font-style: ${italic ? 'italic' : 'normal'};
  font-weight: ${weight};
  font-display: swap;
  src: url("${prefix}${file}") format("woff2"), local("${family}");
}`;
      });
    })
    .join('\n');
}

export function copyPackagedFonts(outputs) {
  const srcDir = path.join(REPO_ROOT, 'packages/css/fonts');
  const destDir = path.join(getGenCss(), 'fonts');
  const outRoot = getOutRoot();
  fs.mkdirSync(destDir, { recursive: true });
  if (!fs.existsSync(srcDir)) return;
  for (const name of fs.readdirSync(srcDir)) {
    const from = path.join(srcDir, name);
    const to = path.join(destDir, name);
    if (fs.statSync(from).isFile()) {
      fs.copyFileSync(from, to);
      outputs.push(rel(outRoot, to));
    }
  }
}

