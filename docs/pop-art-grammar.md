# Pop Art print grammar

Use ordinary Groovster canonical HTML with `data-era="pop-art"`. Costume is the default. `data-fidelity-band="standard"` keeps the keyline and one yellow plate. `"whisper"` keeps square ink and the palette, without dots or plates. `data-mode="dark"` is a black ground with the same process inks. `data-density="compact"` quiets plates and keeps body type on controls.

## Sources

The look comes from 1950s and 1960s commercial printing, not from a single painting. Process color was printed as separate cyan, magenta, yellow, and black plates. Halftone and Ben-Day screens turned flat ink into tone by a regular dot, with each ink at its own angle (cyan near 15°, black near 45°). Advertising and comic pages were built as hard panels with a heavy keyline and a gutter. Display type was a poster face; reading type stayed a plain grotesque.

Edit `spec/eras/pop-art/era.spec.json`, `spec/eras/pop-art/print.spec.json`, and the four token files. `tools/gen/src/pop-art-decorators.js` turns that spec into CSS. `pnpm gen` refreshes CSS, MCP data, and agent cards. Do not edit generated files.

The print sheet is original geometry: three offset rectangles, a halftone pattern, a diagonal banner with no words, and a registration mark. It is not a traced comic panel, product logo, or portrait. Lilita One (already bundled, OFL) is the poster face. Source Sans 3 stays on body copy, fields, tables, and compact controls. IBM Plex Mono stays on code.

## How it differs

Atomic uses pills, script, starbursts, and boomerang corners. Memphis uses squiggles, confetti, and a black offset sticker shadow. Groovy uses flowing contours and botanical lobes. Pop Art uses square panels, a black keyline, process cyan/magenta/yellow, and a plate that is offset on two axes in costume. Dots never sit under text.

## Fidelity and density

| Band | Treatment |
| --- | --- |
| Costume | Page dots, perpendicular cyan and magenta plates, colored panel headers, full print sheet. |
| Standard | Poster headings, keylines, one yellow plate. No page dots or sheet. |
| Whisper | Square edges and the palette. Body type on controls. No plates or dots. |

Compact density removes plates and the sheet even in costume, and keeps body type on buttons. Comfortable density is the poster rhythm. Both modes keep ink, not process color, on small text. Focus rings stay visible. Decoration does not receive pointer events.

## Examples

- Entertainment: `demos/reference/pop-art-marquee/index.html`
- Retail: `demos/reference/pop-art-counter/index.html`
- Dashboard: `demos/reference/pop-art-desk/index.html`
- Every component: `demos/showcase/pop-art.html`
- Browser check: `node scripts/pop-art-browser.mjs`
- Review notes: `docs/pop-art-review.md`
