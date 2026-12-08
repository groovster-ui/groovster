# Quality program

Living notes for the quality, catalog, and visual pass. Scores are expert judgments from rendered Style Lab screenshots, not measurements.

## Inspection limit

Screenshots are the Style Lab hero at 1280×800, costume, light, for all 12 eras, plus dark costume, whisper, and a 390px viewport for Nordic, Futurist, and Folklore. The component gallery below the hero was only partly in frame. Phone layouts were not captured for the older eras. No score below treats an uninspected state as a pass.

Shots from this pass: `/tmp/groovster-audit/before/` (local, not committed).

## Catalog defects fixed on this branch

| Problem | Status |
|---|---|
| Skill listed 9 eras and 5 recipes | Fixed. `skills/groovster/SKILL.md` names every era in `spec/eras` and all 10 recipes. Platform copies are symlinks to that file. |
| Dense switcher hardcoded 9 eras | Fixed. `pnpm gen` stamps `demos/apps-dense/shared/switch.js` from `spec/eras`. |
| README said 21 components and six MCP tools | Fixed. README, MCP readme, `docs/agents.md`, `llms.txt`, and the registry readme match the spec and `TOOL_DEFS`. |
| Validator floor still said 21 | Removed. Drift check already guards the packaged catalog. |
| Recipe cards omitted Nordic, Futurist, and Folklore | Those eras are now in `alsoFits` on the recipes they suit. Mail and chat stay neutral-first. |
| `recommend` could not reach Art Nouveau | `art nouveau` / `art-nouveau` / `whiplash` now route there. Hotel and editorial keyword routes are unchanged. |
| Tests allowed the lists to drift | `tests/unit/agent-catalog.test.mjs` compares the skill, README counts, switcher, and recipe era ids to `spec/`. |

`pnpm check` passed. Catalog unit tests and MCP stdio passed.

Not changed, on purpose: eval tasks still store numeric fidelity. The harness maps those numbers onto bands, and the era schema still requires the numbers. Public HTML uses `data-fidelity-band`.

## Hero judgments

Class 1 is a recolored conventional UI. Class 2 is ornament pasted on a conventional UI. Class 3 is a composition that changes the interface. Weights: authenticity 25, craft 20, consistency 20, type 15, use 10, responsive 10. Responsive is blank where phone width was not captured. The total then covers the other 90 points, scaled to 10.

| Era | Auth | Craft | Consist. | Type | Use | Phone | Total | Class |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| neutral | 8 | 7 | 7 | 7 | 8 | | 8.1 | quiet system, as specified |
| deco | 8 | 8 | 7 | 8 | 8 | | 8.6 | 3 |
| bauhaus | 8 | 8 | 7 | 8 | 8 | | 8.6 | 3 |
| groovy | 8 | 8 | 8 | 8 | 8 | | 8.9 | 3 |
| neon | 8 | 8 | 7 | 8 | 7 | | 8.4 | 3 |
| memphis | 7 | 7 | 7 | 7 | 8 | | 7.8 | 3 |
| mcm-atomic | 7 | 7 | 6 | 7 | 8 | | 7.6 | 2–3, starburst still sits beside the copy |
| swiss | — | — | — | — | — | | — | not scored; the frame was invalid lab markup |
| art-nouveau | — | — | — | — | — | | — | not scored; the frame was invalid lab markup |
| futurist | 6 | 5 | 6 | 7 | 8 | 7 | 6.3 | 2 |
| folklore | 5 | 5 | 6 | 6 | 8 | 7 | 5.9 | 2 |
| nordic | 5 | 4 | 6 | 5 | 8 | 7 | 5.5 | 2 |

Evidence, weakest first:

- Nordic, Futurist, and Folklore share one hero: cream or dark text column, illustration in a right-hand slab, same eyebrow, same overview cards. Phone stacks that slab under the copy. Whisper correctly removes the slab. Identity is the picture, not the geometry. Nordic and Bauhaus both use League Spartan. Folklore asks for Bodoni Moda, which is not in `FONT_FILES` and has no shipped WOFF2, so other machines fall back to a local face.
- Nordic dark mode paints the text column and the flower plate the same green, so the split disappears.
- The Art Nouveau and Swiss frames in this pass used a Style Lab hero that put `ew-hero__panel` and `ew-hero__content` on the same element. Anatomy nests them. Combined, Art Nouveau placed the title on the medallion and Swiss broke the title into a one-column stack. Those rows are withdrawn. The nested markup is on `quality/era-craft`, and that branch's screenshots show the title beside the medallion and the Swiss title as horizontal display type.

Deco, Bauhaus, Groovy, Neon, and Memphis change alignment, frame, type, and ornament together. They are the reference for the three newer families. Those families should not be redesigned into copies of the older ones.

## Next

The baseline above is this branch. The follow-up is `quality/era-craft`:

1. Nordic flowers sit on the page color, in Josefin Sans. Futurist uses a diagonal wedge and a costume button offset. Folklore opens with a night band in Fraunces, which is the shipped face. Bodoni Moda was never packaged.
2. Style Lab nests the hero panel and content. Art Nouveau and Swiss were re-shot after that and no longer collide.
3. Bundle gzip on that branch is 80719 bytes, against a baseline of 80353 and a guard of 96424.

Still open on the older eras: component galleries were not reviewed frame by frame, and phone layouts were not captured. Agent token experiments were not run.

## Arts & Crafts

Id `arts-and-crafts`. Costume is a title page: cloth only in the margin, a double rule, horizontal friezes, and a square botanical device. Standard keeps the rule and drops the pictures. Whisper left-aligns. `willow` hangs leaves from a straight stem and uses indigo. `book` is the quiet reading page. Display is Source Serif 4, already packaged. No new font files. The prints are original and stay off body type and form controls.

Reference pages: `demos/reference/bramble-press` (marketing), `demos/reference/cloth-hall` (fictional shop), `demos/reference/bindery` (dense whisper dashboard). Style Lab discovers the era, both dialects, and all 46 components from the generated catalog.

## Victorian

Added on `quality/victorian`, stacked on the Arts and Crafts branch. Costume centers the title in a gilt double frame with ink corner blocks. Whisper left-aligns and drops the frame. The `parlor` dialect stays left-aligned in costume and uses a forest action. Display is Cormorant Garamond, already packaged for Art Nouveau. The frame is the difference.

Style Lab, inspected: light costume, dark costume, dark whisper, parlor (frame and centering gone, forest button), and 390px light costume. Gzip of `era-widgets.css` is 83382, guard 96424. Editorial card is 2197 characters, budget 2200.
