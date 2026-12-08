/**
 * Generate React wrappers from component specs.
 * Distinguishes native tags, attributes, root classes, anatomy, and web components.
 * Do not hand-edit packages/react/src — change this generator or the specs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getOutRoot } from './paths.js';
import { writeText, rel } from './io.js';

import { toPascal, parseNativeElement, patternOf } from './react-generation/spec-helpers.js';
export { parseNativeElement } from './react-generation/spec-helpers.js';
import { emitChoice, emitField, emitSelect, emitSlider } from './react-generation/form-controls.js';
import { emitDialog, emitAlert, emitBreadcrumb, emitIconButton, emitAvatar } from './react-generation/structured-components.js';
import { emitLeaf } from './react-generation/leaf.js';
import { eraRootSource, packageJsonSource, readmeSource } from './react-generation/package-templates.js';

function assertRequiredAnatomy(comp, source) {
  if (!source.includes(comp.className)) {
    throw new Error(`${comp.id} generated source is missing root class ${comp.className}`);
  }
  if (/createElement\(\s*'[^']*\[/.test(source) || /createElement\(\s*'[^']*\|/.test(source)) {
    throw new Error(`${comp.id} generated an invalid tag`);
  }
}

export function componentSource(comp) {
  const native = parseNativeElement(comp.nativeElement);
  const pattern = patternOf(comp, native);
  let source;
  if (pattern === 'choice') source = emitChoice(comp, native);
  else if (pattern === 'field') source = emitField(comp, native);
  else if (pattern === 'select') source = emitSelect(comp);
  else if (pattern === 'slider') source = emitSlider(comp);
  else if (pattern === 'dialog') source = emitDialog(comp);
  else if (pattern === 'alert') source = emitAlert(comp);
  else if (pattern === 'breadcrumb') source = emitBreadcrumb(comp);
  else if (pattern === 'icon-button') source = emitIconButton(comp);
  else if (pattern === 'avatar') source = emitAvatar(comp);
  else if (pattern === 'void') source = emitLeaf(comp, native, { voidElement: true });
  else if (pattern === 'host') source = emitLeaf(comp, native, { host: true });
  else source = emitLeaf(comp, native);
  assertRequiredAnatomy(comp, source);
  return source;
}

export function generateReactPackage(components, outputs) {
  const root = path.join(getOutRoot(), 'packages/react');
  const src = path.join(root, 'src');
  fs.mkdirSync(src, { recursive: true });

  const indexLines = ['/** Generated React wrappers for Groovster — do not hand-edit. */', ''];
  for (const comp of components) {
    const name = toPascal(comp.id);
    const file = path.join(src, `${name}.tsx`);
    writeText(file, componentSource(comp));
    outputs.push(rel(getOutRoot(), file));
    indexLines.push(`export { ${name} } from './${name}.js';`);
    indexLines.push(`export type { ${name}Props } from './${name}.js';`);
  }

  writeText(path.join(src, 'EraRoot.tsx'), eraRootSource());
  outputs.push(rel(getOutRoot(), path.join(src, 'EraRoot.tsx')));
  indexLines.push(`export { EraRoot } from './EraRoot.js';`);
  indexLines.push(`export type { EraRootProps, FidelityBand } from './EraRoot.js';`);
  writeText(path.join(src, 'index.ts'), indexLines.join('\n') + '\n');
  outputs.push(rel(getOutRoot(), path.join(src, 'index.ts')));

  writeText(path.join(root, 'package.json'), packageJsonSource());
  outputs.push(rel(getOutRoot(), path.join(root, 'package.json')));
  writeText(path.join(root, 'README.md'), readmeSource());
  outputs.push(rel(getOutRoot(), path.join(root, 'README.md')));
  return components.map((comp) => toPascal(comp.id));
}
