# Using Groovster from an agent

## Primary workflow: autonomous reskinning

Use the design-only skill and selected context. Neither requires pnpm, React or a Groovster runtime. Run `node /path/to/groovster/scripts/install-skill.mjs` from the target project, then `node /path/to/groovster/scripts/export-design-context.mjs --era deco --fidelity standard > design.json`. Ask the agent to preserve the existing UI stack, components and behavior. The subsequent web recipes, component packages and MCP tools are optional legacy references. Use `--legacy` with the standalone skill installer only if those recipe references are required.

Groovster does not require an account, an API key, or a hosted compiler. Copy files from this repository.

## Skill

The same folder works in each environment:

| Environment | Project path | User path |
|---|---|---|
| Cursor | `.cursor/skills/groovster` | `~/.cursor/skills/groovster` |
| Claude Code | `.claude/skills/groovster` | `~/.claude/skills/groovster` |
| Codex | `.agents/skills/groovster` | `~/.codex/skills/groovster` |

From a project that can see this repo, install the packed library and the skill together:

```bash
node /path/to/groovster/scripts/install-app.mjs --into ../my-app --skill all
```

`--skill` is `cursor`, `claude`, `codex`, or `all`. That copies `skills/groovster` into the project paths below. It does not publish and does not install globally. `node scripts/install-skill.mjs` from the Groovster checkout still copies the skill alone.

Read `references/recipes.txt`, then one `references/<id>.md`, then `references/llms/<component>.md` for the components named on that card. Read `references/hero.md` when the card's page fidelity is standard or costume. Do not open `references/anatomy.md`; it repeats every component.

Codex also reads `AGENTS.md`. Point that file at the skill folder. Do not paste every component document into the prompt.

## CSS and behavior

Copy `packages/css/dist/era-widgets.css` together with `packages/css/dist/fonts/`. The stylesheet loads those fonts with a relative URL.

After `install-app.mjs`, link the installed files:

```html
<link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />
<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>
```

A page fixed to one era can link `dist/base.css`, the component files it uses, and `dist/eras/<id>.css` instead of the bundle. Era ids are the filenames in `dist/eras/`. Published CSS and the element script import no packages.

Hard widgets (tabs, select, menu, popover, tooltip, toast, slider, tree, combobox, number field, file drop, and a resizable split) need `packages/elements/dist/era-elements.js`. Accordion, stepper, timeline, and progress stay on native `details`, `ol`, and `progress`. A command palette is a dialog around a combobox. A notification center is a popover, list, and badge. Sortable tables, bulk selection, and pagination compose the existing table, checkbox, search, and pagination components.

Charts are the `ew-chart` figure: line, area, bar, horizontal bar, sparkline, donut, and gauge. Read `generated/llms/chart.md`. Geometry lives in `packages/charts` and does not set color. Era CSS paints the SVG. Pages ship the SVG statically. `renderChart` is the optional update path. See [Charts](charts.md).

## MCP

Optional. The server is `packages/mcp/src/server.js` over stdio.

Call `recommend` once. The reply includes the era, fidelity, sections, components, layout, and accessibility rules, plus hero HTML when the page is not whisper. Do not open the recipe card after that. Call `get_component` only for a widget you are about to write. Call `list_components` only to find an id. `find_recipe` ranks recipes when you already know the product and want the other hits. Call `validate` with the recipe id when the page is drafted.

## Export an era to a non-web UI

From the checkout, run `pnpm install --frozen-lockfile`, `pnpm gen`, and
`pnpm exec playwright install chromium`. Discover the exact era, mode, dialect,
and fidelity IDs before exporting. Use `node scripts/export-era.mjs --list` for
JSON on stdout without package-manager logging or a browser.

```sh
pnpm export:era --era deco --mode dark --fidelity standard --viewport 1280x720 --out ../deco-export
```

For artistic guidance alone, run `node scripts/export-era.mjs --era deco --dialect streamline --fidelity standard --design-only --out ../deco-export`. This writes `design.json` without launching Chromium or requiring generated CSS. Full exports also include the same guidance under `theme.json.designLanguage`, composed from the canonical era identity, axes, selected dialect and fidelity rules plus portable composition examples. Dialect and fidelity rules take precedence over generic era motifs.

Every catalog era is supported. Omit the dialect to keep the era default.
`theme.json` contains the selected settings, resolved root color tokens (CSS
and 8-bit sRGB hex, with an alpha byte when needed), font stacks, and matching
bundled font-face paths relative to the checkout. `preview.png` captures the
top viewport of the canonical Style Lab without its controls. Existing files
with those names are replaced. For a compatible system Chromium, set
`CHROMIUM_PATH` to its executable.

Use the color values and font references to map style roles onto native
controls; use the PNG as a visual reference, not as the interactive UI.
Gradients, shadows, and component-local styles aren't flattened into tokens.
The export doesn't copy fonts or install any native theme. Check the target's
font formats and licenses before redistributing assets.

## Limits

Recipes describe composition. They do not add a theme. Payments, accounts, and remote images are out of scope. Fidelity is `whisper`, `standard`, or `costume` on the same element as `data-era`, or on an ancestor.

## Home Assistant palette adapter

After a full era export, run:

```sh
node scripts/export-home-assistant.mjs --theme ../deco-export/theme.json --out ../deco-export/groovster.yaml
```

This maps opaque resolved semantic colors into native Home Assistant theme YAML, with a mode-specific theme and no custom-card dependency. It deliberately leaves status colors unchanged. Copy the YAML into the configured themes directory of a test instance, reload themes using the frontend.reload_themes action, and select the generated theme in the user profile. Roll back by selecting the previous theme. See https://www.home-assistant.io/integrations/frontend/ and https://contributors.home-assistant.io/marketplace/reference/theme-variables/ for supported settings. Geometry, typography and ornament are not fully translated by this palette adapter; inspect actual screens for contrast, state visibility and compatibility. No live Home Assistant installation is implied by generating the file.
