# Using Groovster from an agent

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

## Limits

Recipes describe composition. They do not add a theme. Payments, accounts, and remote images are out of scope. Fidelity is `whisper`, `standard`, or `costume` on the same element as `data-era`, or on an ancestor.
