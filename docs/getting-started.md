# Getting started

Groovster is not on the npm registry. From a checkout, install packed tarballs into an empty project. The command does not publish and does not install anything globally.

## Shortest path

```bash
node /path/to/groovster/scripts/install-app.mjs --into ../my-app
```

That packs `@groovster/css` and `@groovster/elements`, installs them in `../my-app`, copies a one-page example, and prints the era ids in `dist/eras/`. Serve the folder over HTTP and open `index.html`. The page switches era, light and dark mode, fidelity, and density, and opens a native dialog.

Node 20 or newer is enough for that path. You do not need pnpm unless you are packaging the React wrappers.

## Other examples

| Flag | What you get |
|---|---|
| `--example html` | Full CSS bundle and a native dialog |
| `--example vanilla` | Full bundle, tabs, and `dist/era-elements.js` (the default) |
| `--example selective` | `base.css`, button, card, dialog, tabs, density, deco, and neon |
| `--example react --react 18` | React 18.3.1 page. Needs `pnpm install` in the checkout first |
| `--example react --react 19` | React 19.0.0 page |
| `--mcp` | Packed MCP server and `groovster.mcp.json` |
| `--skill cursor` | Skill in `.cursor/skills/groovster`. Also `claude`, `codex`, or `all` |

Link the files yourself:

```html
<link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />
<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>
<div class="ew-root" data-era="deco" data-mode="light" data-fidelity-band="costume" data-density="comfortable">
  <button type="button" class="ew-button">Save</button>
</div>
```

Era ids are the filenames in `node_modules/@groovster/css/dist/eras/`. The bundle loads fonts from `dist/fonts/` beside it. A selective page links `dist/base.css`, the component files it uses, and `dist/eras/<id>.css` instead of the bundle. Hard widgets can load one file, such as `dist/ew-tabs.js`, instead of `dist/era-elements.js`.

Bundlers can import `@groovster/css/era-widgets.css`. That export name is not a file at the package root. HTML `href` and `src` need the `dist/` path.

Examples live in `fixtures/consumers/`. `pnpm test:consumers` installs each one from packed tarballs outside the checkout, including React 18, React 19, MCP, and the Cursor, Claude Code, and Codex skills.

## Setup size

Measured against packed `@groovster/css` 0.1.0-alpha.0 before this path existed:

| | Before | After |
|---|---|---|
| Commands after Node is installed | 4: enable pnpm, clone, `pnpm install`, `pnpm gen`, then 3 copies (CSS, fonts, elements) | 1: `node scripts/install-app.mjs --into <app>` |
| Files you write | The page, and the README href `node_modules/@groovster/css/era-widgets.css` was not a file | 0. The example is copied |
| Disk paths that 404 | CSS bundle at the package root, and `era-elements.js` at the elements package root | 0. Both files are under `dist/` |
| Font files in the CSS tarball | 52 under `package/fonts/` and the same 52 under `package/dist/fonts/`. Tarball 994,605 bytes | 52 under `package/dist/fonts/` only. Tarball 984,040 bytes |

The React example is the same one command. It builds `@groovster/react` in the checkout, packs it, and installs `react` and `react-dom` in the app.
