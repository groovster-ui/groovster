# Pop Art review and validation

Checked on `feat/pop-art` before the pull request. The era is an original print grammar: square keylines, process cyan, magenta, and yellow, and a halftone sheet. It does not trace a painting, comic panel, or product logo.

## Visual passes

1. **First render.** Costume pages showed the print sheet cropped against a short hero, and card headers stopped short of the right keyline because a negative margin fought `max-width: 100%` on card children. Show cards were empty poster frames.
2. **Second render.** The costume hero is tall enough for the sheet to sit beside the title. Headers are full-bleed. Show and product art is original flat geometry. Dark costume keeps the same inks on a black ground. Whisper drops the sheet, the page dots, and the plates. A 390px-wide costume pass keeps the sheet as a band under the title, wraps navigation, and stacks the cards.
3. **Reading type.** Prices, price notes, and colored headers use stamp ink on the process color. Process color is not used for small text. Search labels sit above the field.

These are qualitative checks of the captured screenshots, not a measured art score or a usability study.

## Results

| Check | Result |
| --- | --- |
| Generation check | Pass: schema validation, budgets, drift, and no runtime imports. |
| Contrast | Pass for every era, including pop-art, in light and dark. |
| Lint | Pass. |
| Unit tests | 243/243 pass, including the three Pop Art tests. |
| Chromium layout | 176/176 pass. Four pages, six widths (320–1440), both modes, costume/standard/whisper, plus compact at 390 and 1280. |
| Chromium axe WCAG A/AA | 48/48 pass (every page, 390 and 1280, both modes, three bands). Automated audits do not establish complete accessibility conformance. |
| Keyboard and page behavior | Gallery tabs, slider, menu, dialog, popover, checkbox, and switch. Shop filter and fictional cart. Desk search and status filter. |
| Package size | `era-widgets.css` gzip 84,282 bytes after merging main. Limit 96,424 (baseline 80,353). Pop Art era file 32,659 bytes, gzip 5,298. |
| MCP smoke | Pass, including `pop-art` in `list_eras`. |

Chromium was 159.0.8154.6. The runner is `node scripts/pop-art-browser.mjs` and is a CI step. Forced colors and reduced motion are in the era CSS. Firefox, Safari, and assistive-technology review were not run.
