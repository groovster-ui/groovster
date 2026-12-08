/** Read-only maintenance audit. Candidates are not proof of dead code. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).split('\0').filter(Boolean);
const sourceFiles = tracked.filter((file) => /\.(?:[cm]?js|tsx?|mts|cts)$/.test(file) && !/(?:^|\/)(?:dist|generated|node_modules|registry)(?:\/|$)/.test(file));
const sources = new Set(sourceFiles);
const privateModule = /^(?:tools\/gen\/src\/(?:era-expansion|component-rules|app-component-rules|react-generation)\/|packages\/mcp\/src\/tools\/|scripts\/playground\/)/;
const declarations = new Map();
const references = new Map();
const external = new Set();

function resolveLocal(file, specifier) {
  const joined = path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier));
  return [joined, joined.replace(/\.js$/, '.ts'), joined.replace(/\.js$/, '.tsx'), joined + '.js', joined + '.mjs', joined + '.ts', joined + '/index.js'].find((candidate) => sources.has(candidate));
}

function reference(file, specifier, names = ['*']) {
  if (!specifier.startsWith('.')) {
    if (!specifier.startsWith('node:')) external.add(specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/'));
    return;
  }
  const target = resolveLocal(file, specifier);
  if (!target) return;
  const used = references.get(target) || new Set();
  for (const name of names) used.add(name);
  references.set(target, used);
}

for (const file of sourceFiles) {
  const source = ts.createSourceFile(file, fs.readFileSync(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest, true);
  const exported = new Set();
  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteralLike(node.moduleSpecifier)) {
      const names = [];
      const clause = node.importClause;
      if (clause?.name) names.push('default');
      if (clause?.namedBindings) {
        if (ts.isNamespaceImport(clause.namedBindings)) names.push('*');
        else for (const element of clause.namedBindings.elements) names.push((element.propertyName || element.name).text);
      }
      reference(file, node.moduleSpecifier.text, names);
    } else if (ts.isExportDeclaration(node)) {
      const named = node.exportClause && ts.isNamedExports(node.exportClause);
      if (named) for (const element of node.exportClause.elements) exported.add(element.name.text);
      if (node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) {
        reference(file, node.moduleSpecifier.text, named ? node.exportClause.elements.map((element) => (element.propertyName || element.name).text) : ['*']);
      }
    } else if (ts.isCallExpression(node) && node.arguments.length && ts.isStringLiteralLike(node.arguments[0])) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require')) {
        reference(file, node.arguments[0].text);
      }
    }
    if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
      if (node.modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword)) exported.add('default');
      else if (node.name && ts.isIdentifier(node.name)) exported.add(node.name.text);
      else if (ts.isVariableStatement(node)) {
        for (const decl of node.declarationList.declarations) if (ts.isIdentifier(decl.name)) exported.add(decl.name.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (privateModule.test(file)) declarations.set(file, exported);
}

const unused = [];
for (const [file, names] of declarations) {
  const used = references.get(file) || new Set();
  if (used.has('*')) continue;
  for (const name of names) if (!used.has(name)) unused.push(`${file}:${name}`);
}

const manifests = tracked.filter((file) => /^(?:package\.json|(?:packages|tools)\/[^/]+\/package\.json)$/.test(file));
const dependencyCandidates = [];
const corePackages = new Set(['@groovster/css', '@groovster/elements', '@groovster/tokens']);
for (const file of manifests) {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  for (const section of ['dependencies', 'optionalDependencies', 'peerDependencies', 'devDependencies']) {
    const names = Object.keys(manifest[section] || {});
    if (corePackages.has(manifest.name) && section !== 'devDependencies' && names.length) {
      throw new Error(`${manifest.name} must remain runtime-dependency-free: ${section} ${names.join(', ')}`);
    }
    for (const name of names) {
      if (!external.has(name)) dependencyCandidates.push(`${file}:${section}:${name}`);
    }
  }
}

const images = tracked.filter((file) => /\.(?:png|jpe?g|webp|gif|svg)$/i.test(file));
const snapshotImages = images.filter((file) => /(?:^|\/)(?:baselines|shots|screenshots|sheets|quality-audit)(?:\/|$)/.test(file));
const snapshotBytes = snapshotImages.reduce((bytes, file) => bytes + fs.statSync(path.join(root, file)).size, 0);
const blobs = new Map();
for (const line of execFileSync('git', ['ls-files', '--stage', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).split('\0')) {
  const match = line.match(/^\d+ ([0-9a-f]+) 0\t(.+)$/s);
  if (!match || !/\.(?:png|jpe?g|webp|gif|svg)$/i.test(match[2])) continue;
  const group = blobs.get(match[1]) || [];
  group.push(match[2]);
  blobs.set(match[1], group);
}
const duplicates = [...blobs.values()].filter((group) => group.length > 1);

console.log(JSON.stringify({
  sourceFiles: sourceFiles.length,
  privateModules: declarations.size,
  unusedPrivateExportCandidates: unused,
  dependenciesWithoutStaticImport: dependencyCandidates,
  imageFiles: images.length,
  snapshotImages: snapshotImages.length,
  snapshotBytes,
  identicalImageGroups: duplicates.length,
  duplicateImageExamples: duplicates.slice(0, 10),
  note: 'Review candidates manually: CLI tools, dynamic lookup, generated consumers, public entry points, and screenshot histories may require these files. No deletion is performed.',
}, null, 2));
