#!/usr/bin/env node
/**
 * Install packed Groovster tarballs into a directory outside this repo.
 * Does not publish and does not install anything globally.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { installSkill, PLATFORM_DIRS } from './install-skill.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(repo, 'package.json'));

export const REACT_VERSIONS = {
  18: '18.3.1',
  19: '19.0.0',
  '18.3.1': '18.3.1',
  '19.0.0': '19.0.0',
};

const EXAMPLES = new Set(['html', 'vanilla', 'selective', 'react']);

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed\n${result.stderr || result.stdout}`);
  }
  return result.stdout || '';
}

function packOne(dir, dest) {
  const output = run('npm', ['pack', '--json', '--pack-destination', dest], dir);
  const meta = JSON.parse(output.slice(output.indexOf('[')));
  return path.join(dest, meta[0].filename);
}

function buildReact(root) {
  const tsc = path.join(root, 'packages/react/node_modules/.bin/tsc');
  if (!fs.existsSync(tsc)) {
    throw new Error('React packaging needs workspace dependencies. Run pnpm install in the Groovster checkout, then retry.');
  }
  run(tsc, ['-p', 'tsconfig.json'], path.join(root, 'packages/react'));
}

export function eraIdsFromCssPackage(pkgRoot) {
  const dir = path.join(pkgRoot, 'dist/eras');
  if (!fs.existsSync(dir)) throw new Error(`Packed CSS is missing dist/eras in ${pkgRoot}`);
  return fs.readdirSync(dir)
    .filter((name) => name.endsWith('.css'))
    .map((name) => name.slice(0, -'.css'.length))
    .sort();
}

export function packLibrary(root, dest, { react = false, mcp = false } = {}) {
  fs.mkdirSync(dest, { recursive: true });
  if (react) buildReact(root);
  const packs = {
    css: packOne(path.join(root, 'packages/css'), dest),
    elements: packOne(path.join(root, 'packages/elements'), dest),
    react: null,
    mcp: null,
  };
  if (react) packs.react = packOne(path.join(root, 'packages/react'), dest);
  if (mcp) packs.mcp = packOne(path.join(root, 'packages/mcp'), dest);
  return packs;
}

function assertDest(root, into) {
  if (!into) throw new Error('Pass --into <directory> outside the Groovster checkout.');
  const dest = path.resolve(into);
  if (dest === root || dest.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Refusing to install into ${dest}. Choose a directory outside the Groovster checkout.`);
  }
  return dest;
}

function copyExample(root, example, dest) {
  const fixture = path.join(root, 'fixtures/consumers', example);
  if (!fs.existsSync(fixture)) throw new Error(`Unknown example ${example}`);
  fs.cpSync(fixture, dest, { recursive: true });
  if (example !== 'react') {
    fs.copyFileSync(path.join(root, 'fixtures/consumers/switch.js'), path.join(dest, 'switch.js'));
  }
}

function bundleReact(dest) {
  let esbuild;
  try {
    esbuild = require('esbuild');
  } catch {
    throw new Error('React packaging needs esbuild from the checkout. Run pnpm install in the Groovster checkout, then retry.');
  }
  esbuild.buildSync({
    absWorkingDir: dest,
    entryPoints: ['demo.jsx'],
    bundle: true,
    format: 'iife',
    outfile: 'demo.js',
    jsx: 'automatic',
    platform: 'browser',
    target: 'es2022',
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'silent',
  });
}

function writeMcpConfig(dest) {
  const server = path.join(dest, 'node_modules/@groovster/mcp/src/server.js');
  const config = {
    mcpServers: {
      groovster: {
        command: 'node',
        args: [server],
      },
    },
  };
  fs.writeFileSync(path.join(dest, 'groovster.mcp.json'), `${JSON.stringify(config, null, 2)}\n`);
}

export function installApp({
  into,
  example = 'vanilla',
  reactVersion = '',
  mcp = false,
  skill = '',
  packs,
  root = repo,
} = {}) {
  const dest = assertDest(root, into);
  if (example && !EXAMPLES.has(example)) throw new Error(`Unknown example "${example}". Use html, vanilla, selective, or react.`);
  let version = reactVersion;
  if (example === 'react' && !version) version = '19';
  if (version && !REACT_VERSIONS[version]) throw new Error(`Unknown React version "${version}". Use 18 or 19.`);
  const resolvedReact = version ? REACT_VERSIONS[version] : '';
  fs.mkdirSync(dest, { recursive: true });
  const ownPacks = !packs;
  const packDir = ownPacks ? fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-pack-')) : null;
  try {
    const packed = packs || packLibrary(root, packDir, { react: Boolean(resolvedReact), mcp });
    if (example) copyExample(root, example, dest);
    if (!fs.existsSync(path.join(dest, 'package.json'))) {
      fs.writeFileSync(path.join(dest, 'package.json'), `${JSON.stringify({
        name: 'groovster-app',
        private: true,
        type: 'module',
      }, null, 2)}\n`);
    }
    const tarballs = [packed.css, packed.elements];
    if (resolvedReact) {
      if (!packed.react) throw new Error('React tarball was not packed.');
      tarballs.push(packed.react, `react@${resolvedReact}`, `react-dom@${resolvedReact}`);
    }
    if (mcp) {
      if (!packed.mcp) throw new Error('MCP tarball was not packed.');
      tarballs.push(packed.mcp);
    }
    run('npm', ['install', '--ignore-scripts', '--no-fund', '--no-audit', ...tarballs], dest);
    if (example === 'react') bundleReact(dest);
    if (mcp) writeMcpConfig(dest);
    const skills = skill
      ? installSkill(dest, skill === 'all' ? Object.keys(PLATFORM_DIRS) : [skill])
      : [];
    const eras = eraIdsFromCssPackage(path.join(dest, 'node_modules/@groovster/css'));
    const packages = ['@groovster/css', '@groovster/elements'];
    if (resolvedReact) packages.push('@groovster/react', 'react', 'react-dom');
    if (mcp) packages.push('@groovster/mcp');
    return { dir: dest, eras, packages, example, skills, packs: packed };
  } finally {
    if (packDir) fs.rmSync(packDir, { recursive: true, force: true });
  }
}

function take(argv, index, flag) {
  const value = argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`${flag} needs a value`);
  return value;
}

export function parseArgs(argv) {
  const opts = {
    into: '',
    example: undefined,
    reactVersion: '',
    mcp: false,
    skill: '',
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--into') opts.into = take(argv, i, arg);
    else if (arg === '--example') opts.example = take(argv, i, arg);
    else if (arg === '--react') opts.reactVersion = take(argv, i, arg);
    else if (arg === '--skill') opts.skill = take(argv, i, arg);
    else if (arg === '--mcp') opts.mcp = true;
    else if (arg === '--no-example') opts.example = '';
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else throw new Error(`Unknown argument ${arg}`);
    if (arg === '--into' || arg === '--example' || arg === '--react' || arg === '--skill') i += 1;
  }
  if (opts.example === undefined) {
    if (opts.reactVersion) opts.example = 'react';
    else if (opts.mcp && !opts.skill) opts.example = '';
    else opts.example = 'vanilla';
  }
  return opts;
}

const HELP = `Install packed Groovster into an empty project. Does not publish and does not install globally.

node scripts/install-app.mjs --into <directory> [options]

  --example html|vanilla|selective|react   Page to copy (default vanilla)
  --react 18|19                            React peer. Selects the react example unless --example is set
  --mcp                                     Install the MCP server and write groovster.mcp.json
  --skill cursor|claude|codex|all           Copy the agent skill into the project
  --no-example                              Packages only
`;

const invoked = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      console.log(HELP);
      process.exit(0);
    }
    const result = installApp(opts);
    console.log(`Installed ${result.packages.join(', ')} into ${result.dir}`);
    console.log(`Eras (${result.eras.length}): ${result.eras.join(', ')}`);
    if (result.example) console.log(`Example: ${result.example}. Serve the folder over HTTP and open index.html.`);
    for (const item of result.skills) console.log(`Skill ${item.platform} -> ${item.dest}`);
  } catch (error) {
    console.error(error.message || error);
    process.exit(1);
  }
}
