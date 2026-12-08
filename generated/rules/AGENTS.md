# Era Widgets — agent notes (generated)

Use **HTML** with `ew-*` classes. Flip eras with `data-era` (art-nouveau|arts-and-crafts|bauhaus|constructivist|de-stijl|deco|folklore|futurist|groovy|mcm-atomic|memphis|neon|neutral|nordic|pop-art|swiss|victorian).

Fidelity is **bands only**: `data-fidelity-band="whisper|standard|costume"` (`default`/`signature` deprecated aliases of `standard`).
**Costume is the default** when the attribute is absent; set whisper/standard to opt down.
The band may be on the era element or an ancestor.

```html
<link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />
<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>
<div data-era="deco" data-mode="light">
  <button type="button" class="ew-button">Save</button>
</div>
```

Ornament: Neon `.ew-hero` with required `.ew-hero__stage` (sun/mountains/grid) plus `.ew-chrome` / `.ew-script`; Deco `.ew-hero__panel` / stepped frames — documented in `llms.txt` and era cards.

MCP tools: list_eras, list_components, get_era_spec, get_component, install, recommend, find_recipe, validate.
`recommend` returns the era, fidelity, sections, components, layout, and accessibility rules. Do not open the card after that. Call `get_component` for the widget you are about to write.
Load only the llms section you need from `generated/llms/`.
Portable skill: `skills/groovster/SKILL.md`.
