---
name: groovster
description: >-
  Applies Groovster design languages to websites, desktop themes, gaming frontends,
  dashboards and other visual interfaces. Builds responsive websites with era skins
  and website recipes. Use when the user asks for a website, landing page,
  magazine, festival, shop, hotel, booking flow, dashboard, chat, or a visual
  era such as art deco, De Stijl, synthwave, Memphis, mid-century, groovy, Nordic,
  Futurist, Folklore, Bauhaus, Swiss, Art Nouveau, Arts and Crafts, or Victorian. Works without
  an account, API key, or frontend framework.
---

# Groovster design languages

For non-web targets, read `platforms.md` and only the common rules and selected era in `design-language.json`. Inspect the target theme API; do not copy web markup into native applications. For web targets, follow the existing workflow below and use the design-language rules to review composition.

## Website workflow

Groovster skins HTML. Do not add React, Tailwind, or a component library. One HTML tree serves every era. Set `data-era`, `data-mode`, and `data-fidelity-band` on a root.

## Steps

1. Read `references/recipes.txt` and pick one id. Do not open the other recipe files.
2. Read only `references/<id>.md`. Use its era, fidelity, sections, and components. Dashboards and tables stay `whisper`.
3. Write the required sections in order.
4. For each required component, read only `references/llms/<id>.md` and copy that HTML. When the card's page fidelity is `standard` or `costume`, also read `references/hero.md`. Do not open `anatomy.md`.
5. Add the smallest vanilla script for filters, dialogs, and fictional submits. Load `dist/era-elements.js` (`@groovster/elements/era-elements.js`) for tabs, select, menu, popover, tooltip, toast, slider, tree, combobox, number field, file drop, a resizable split, or scheduling (calendar, date picker, date range, time picker, week, agenda).
6. Stack below 800px. Do not set `outline: none`.
7. Check: one `h1`, visible labels, native buttons and dialogs, no remote images or fonts, fictional payments labeled as fictional.
8. Switch `data-era` on that same tree. Do not fork the HTML per era.

## Era and fidelity

Eras: `art-nouveau`, `arts-and-crafts`, `bauhaus`, `constructivist`, `de-stijl`, `deco`, `folklore`, `futurist`, `groovy`, `mcm-atomic`, `memphis`, `neon`, `neutral`, `nordic`, `pop-art`, `swiss`, `victorian`.

Pick one recipe: `chat`, `commerce`, `dashboard`, `editorial`, `event`, `hospitality`, `mail`, `marketing`, `marketplace`, `personal`, `streaming`.

Bands: `whisper`, `standard`, `costume`. Costume is the default when the attribute is absent. Optional `data-dialect` selects a substyle named on that era's card. Omit it for the default.

Costume heroes keep one structure: backdrop, stage, and panel. Read `references/hero.md` for that tree. Each era's CSS places it. Dashboards omit `.ew-hero`.

## CSS

Link `base.css`, the component files you use, and `eras/<id>.css` for each era the page can switch to. Link `era-widgets.css` only when the page switches every era. Fonts are OFL WOFF2 beside the CSS. In installed packages, use `dist/era-widgets.css`, `dist/era-elements.js`, and `dist/fonts/`.

## MCP

If the server is connected, call `recommend` once and follow its sections, components, layout, and a11y. Then `get_component` only for a widget you are about to write. Do not also read the recipe file. Call `list_components` only when you do not know an id. Call `validate` with the recipe id before you finish. Without MCP, the recipe card and the component files named on it are enough.

## Install

From the Groovster repo: `node scripts/install-app.mjs --into <project> --skill all` installs the packed library and skills; `node scripts/install-skill.mjs` installs only skills. Cursor reads `.cursor/skills/`. Claude Code reads `.claude/skills/`. Codex reads `.agents/skills/`. See `docs/agents.md`. There is no hosted service.
