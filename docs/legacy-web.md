# Groovster legacy web reference

Agent-native design languages for visual interfaces, with a CSS-first web implementation. Eras change geometry, typography, ornament, elevation, and surface — not only color. HTML and CSS remain the canonical web interface. React and MCP are optional layers over that web contract.

The [portable design language](../skills/groovster/design-language.json) describes artistic grammar independently of implementation. The [cross-platform workflow](skills/groovster/platforms.md) guides agents adapting it to native themes and dashboards. Cross-platform quality is a hypothesis to test using the [controlled evaluation protocol](design-transfer-evaluation.md), not a demonstrated benchmark result.

**Working title:** Era Widgets. **Never:** Forma UI.

Requires Node `>=20` and pnpm `9.15.9` (`packageManager` in the root `package.json`).

## Architecture

| Path | Role |
|---|---|
| `spec/` | Authoritative components, eras, tokens, budgets, and website recipes |
| `tools/gen/` | Deterministic generator |
| `packages/css/` | Dependency-free era and component CSS |
| `packages/elements/` | Light-DOM custom elements for behavior CSS cannot own |
| `packages/react/` | Generated React wrappers. Peer dependency on React. Published from `dist/` |
| `packages/mcp/` | MCP server. Published with a `data/` copy of the specs it needs |
| `registry/` | Generated registry items |
| `generated/` | Generated docs and agent instructions |

Do not hand-edit generator output. Change `spec/` or `tools/gen/`, then run `pnpm gen`.

## Websites

Reference sites and an every-era preview:

- `demos/recipes/editorial/`, `event/`, `commerce/`, `hospitality/`, `dashboard/`, `marketing/`
- `demos/launch/` — one page, every era
- `demos/showcase/style-lab.html` — catalog-driven era/dialect, fidelity, mode and density preview (serve repo after generation)
- `playground/` — catalog, comparison workspace, and visual workbench. See [docs/playground.md](docs/playground.md).
- Agent skill: `skills/groovster/SKILL.md`
- Install notes: `docs/agents.md`

## Use it in another project

Packages are not on the npm registry. From this checkout, one command packs the CSS and elements tarballs and installs them into an empty directory. It does not publish and does not install anything globally.

```bash
node scripts/install-app.mjs --into ../my-app
```

Serve `../my-app` over HTTP and open `index.html`. The command prints the era ids it found under `dist/eras/`. Details: [Getting started](docs/getting-started.md).

## Install and check

```bash
pnpm install --frozen-lockfile
pnpm gen
pnpm check
```

`pnpm check` validates specs, regenerates, and fails on drift, budget overflows, `@import` in published CSS, or module imports in published element scripts.

Machine-readable component capabilities, CSS composition and optional scripts are indexed in `generated/llms/capabilities.json`. Agents can read the index instead of the full component catalog.

## Selective delivery packs

Use the existing build tools to assemble only the eras and components an application needs:

```bash
pnpm gen
pnpm build:selective --era deco --components button,date-range --out ../my-app/groovster
```

The output contains import-free `groovster.css`, `groovster.js`, the referenced fonts and a manifest. Omit `--components` for a complete single-era pack. Component dependencies are resolved from the specification and canonical markup. The build tool adds no runtime dependency.

To adapt an era to a non-web UI, use the [agent export workflow](docs/agents.md#export-an-era-to-a-non-web-ui) for resolved colors, font references, and a viewport preview.

## HTML and CSS

Link one stylesheet. Full bundle, or a base file plus the components and eras you use:

```html
<link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />
<!-- or dist/base.css, dist/button.css, dist/eras/deco.css -->
<div class="ew-root" data-era="deco" data-mode="light">
  <button type="button" class="ew-button">Save</button>
</div>
```

Published CSS is self-contained: no `@import`. The bundle loads OFL WOFF2 files from `dist/fonts/` next to `dist/era-widgets.css`. The package export `@groovster/css/fonts/*` maps to that directory.

### Dialects

Optional `data-dialect` selects a substyle of the current era; discover supported IDs in its spec or MCP `get_era_spec` (full detail). Omitting it keeps the default style. Fidelity and mode remain independent. See [Style expansion](docs/style-expansion.md).

### Fidelity

`data-fidelity-band` is the fidelity API.

- `costume` — full ornament. **Default when the attribute is absent.**
- `standard` — era geometry with quieter ornament.
- `whisper` — minimal ornament.

`default` and `signature` are deprecated aliases of `standard`. Numeric `data-fidelity` is not a supported attribute. The band may sit on the era element or an ancestor. Details: `FIDELITY.md`.

## React

```bash
pnpm react:build
```

```tsx
import { EraRoot, Button, Checkbox } from '@groovster/react';
import '@groovster/css/era-widgets.css';

export function Demo() {
  return (
    <EraRoot era="deco" fidelityBand="costume">
      <Checkbox name="terms" value="yes" label="Accept terms" />
      <Button>Save</Button>
    </EraRoot>
  );
}
```

`fidelityBand` is `whisper`, `standard`, or `costume`. React 18 and 19 are peer-compatible: wrappers use `forwardRef` and do not rely on React 19-only APIs. The package does not bundle React.

Tabs, select, menu, popover, tooltip, toast, slider, tree, combobox, number field, file drop, a resizable split, and scheduling controls render custom elements. Load `@groovster/elements` before those behaviors run:

```html
<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>
```

## MCP

```bash
pnpm mcp
pnpm mcp:smoke
```

`pnpm mcp:smoke` calls every tool in the repo and again from a packed install outside the repo. Cursor can launch `packages/mcp/src/server.js` over stdio. A published install uses `npx era-widgets-mcp` and the packaged `data/` directory.

Tools: `recommend`, `get_component`, `list_components`, `validate`, `list_eras`, `get_era_spec`, `install`, `find_recipe`.

## Change a component

1. Edit `spec/components/<id>.json`.
2. Run `pnpm gen`.
3. Commit the spec and the generated files together.

Do not add a framework package for the look. Eras stay in CSS.

## Tests

```bash
pnpm test:unit          # generator, drift classifier, token parity
pnpm react:build && pnpm test:react   # build once, then markup plus browser interaction
pnpm test:elements      # custom-element remount and updates
pnpm test:a11y          # axe, keyboard, responsive metrics
pnpm test:packages      # install packed React and CSS outside the workspace
pnpm test:consumers     # packed HTML, vanilla JS, React 18 and 19, selective CSS, MCP, and agent skills
pnpm mcp:smoke
pnpm eval               # deterministic docs / MCP / hybrid harness
pnpm eval -- --live     # optional real-model run; skipped without an API key
pnpm eval:sites         # recipe instruction weight and reference-site checks
pnpm test:sites         # browser checks for the five reference sites
pnpm sizes              # uncompressed, gzip, and brotli sizes
```

`pnpm eval` is a deterministic harness. Its token counts are heuristics. Live model results are recorded only when `GROOVSTER_EVAL_PROVIDER` and a provider key are set. The report keeps those sections separate and does not invent scores.

`pnpm eval:sites` measures instruction weight and whether the reference sites satisfy their recipes. It does not score visual quality and it does not call a model.

## Known limits

- Era skins are the ids in `spec/eras`. Component specs are the JSON files in `spec/components` (61). Recipe ids are the files in `spec/recipes` (11). `generated/manifest.json` lists the same catalogs after `pnpm gen`.
- Vue and Svelte wrappers are not implemented.
- Real-model evaluation is optional and is not a release gate.
- Era spec files still store legacy numeric fidelity ranges because the era schema requires them. Public HTML, React, MCP, and examples use bands.

## Tradeoffs

Groovster stays a CSS-first skin system. React and MCP call the same specs; they are not second implementations of the visuals. JavaScript is limited to widgets whose behavior is not native (tabs, select, menu, popover, tooltip, toast, slider, tree, combobox, number field, file drop, a resizable split, and scheduling). Date and time values still use native inputs. That keeps the agent-facing markup stable and the published CSS free of a bundler. The cost is that rich widgets need a small element script, and fidelity is three named bands rather than a continuous scale.

Which agent setup is most efficient — docs, MCP, or hybrid — is an empirical question. The deterministic harness compares all three on the same tasks. A live leaderboard requires `pnpm eval -- --live` and is not claimed here.

## License

MIT for the core. Default era fonts are OFL.
