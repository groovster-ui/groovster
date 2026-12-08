# Using Groovster from an agent

Groovster does not require an account, an API key, or a hosted compiler. Copy files from this repository.

## Skill

The same folder works in each environment:

| Environment | Project path | User path |
|---|---|---|
| Cursor | `.cursor/skills/groovster` | `~/.cursor/skills/groovster` |
| Claude Code | `.claude/skills/groovster` | `~/.claude/skills/groovster` |
| Codex | `.agents/skills/groovster` | `~/.codex/skills/groovster` |

From the Groovster repo:

```bash
node scripts/install-skill.mjs
```

That copies `skills/groovster` into the three project paths. If a destination is already a link to the source, the script leaves it.

Read `references/recipes.txt`, then one `references/<id>.md`, then `references/llms/<component>.md` for the components named on that card. Read `references/hero.md` when the card's page fidelity is standard or costume. Do not open `references/anatomy.md`; it repeats every component.

Codex also reads `AGENTS.md`. Point that file at the skill folder. Do not paste every component document into the prompt.

## CSS and behavior

A page fixed to one era links `packages/css/dist/base.css`, each component CSS file it uses, and `packages/css/dist/eras/<id>.css`, plus the fonts in `packages/css/dist/fonts/`.

A page that switches every era links `packages/css/dist/era-widgets.css` and those fonts. The full bundle is the large option.

Hard widgets (tabs, select, menu, popover, tooltip, toast, slider) need `packages/elements/dist/era-elements.js`. Published CSS and that script import no packages.

## MCP

Optional. The server is `packages/mcp/src/server.js` over stdio.

Call `recommend` once. The reply includes the era, fidelity, sections, components, layout, and accessibility rules, plus hero HTML when the page is not whisper. Do not open the recipe card after that. Call `get_component` only for a widget you are about to write. Call `list_components` only to find an id. `find_recipe` ranks recipes when you already know the product and want the other hits. Call `validate` with the recipe id when the page is drafted.

## Limits

Recipes describe composition. They do not add a theme. Payments, accounts, and remote images are out of scope. Fidelity is `whisper`, `standard`, or `costume` on the same element as `data-era`, or on an ancestor.
