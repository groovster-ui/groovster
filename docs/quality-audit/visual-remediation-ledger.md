# Visual remediation ledger — December 2026

This is an in-progress implementation record, not a certification. A source-level correction is not closed until current browser and visual evidence support it. Never treat successful screenshot generation as inspection.

## Baseline

- Main at start: `a46371f6ab028672552e990f14dbaba0f20935ca`.
- Existing coverage: [component coverage report](component-coverage/report.json): 17 eras, 26 named dialects (43 total skins), 61 components, 24 axes, 62,952 cells; no reported automated issues or focus misses. This is historical automated evidence, not fresh artistic sign-off.
- [Audit workflow 48013259662](https://github.com/groovster-ui/groovster/actions/runs/48013259662) completed successfully at `58489a33b6eb8ad4ed91a093453f75e6ddd63b95`; its artifact list was empty when checked.
- Current session cannot clone the repository or run its full browser/build suite locally; GitHub CI must verify the patch. No fresh visual inspection or before/after imagery is claimed.
- No new runtime dependencies or generated output changes in this initial batch.

## Concrete defects

| ID | Severity | Finding | Area | Status |
| --- | --- | --- | --- | --- |
| V01 | High | Architectural headline word split | demos/reference/nouveau.css; scripts/nouveau-browser.mjs | Implementation committed; new Range test pending |
| V02 | High | Grand Meridian blank CTA foreground | demos/reference/grand-meridian/index.html; scripts/test-reference-apps.mjs | Source cause confirmed: unlayered anchor color. Implementation committed; test and render pending |
| V03 | High | Atomic and Memphis excessive patterns | Era decorators and actual render matrix | Open |
| V04 | High | Neon alert oversized frame | Neon alert matrix | Open; historical defect not yet reproduced |
| V05 | High | Dashboard cards oversized or sparse | Dense app demos | Open |
| V06 | High | Mobile theme controls dominate layout; tall cards | demos/apps-dense/shared/layout.css | Scrollable single-row switch and flexible toolbar title committed; tall cards and visual verification open |
| V07 | Medium | Generic rounded geometry in angular eras | Bauhaus, Constructivist, De Stijl, Swiss | Open |
| V08 | Medium | Weak numerical typography | Stat, price, calendar, countdown, chart, table | Open |
| V09 | Medium | Repeated botanical/geometric artwork | All SVG and mask assets | Open |
| V10 | High | Quarto Folklore excess empty space below art | demos/apps/reference/layout.css | Remove generic editorial min-height for in-flow Folklore artwork; visual review pending |
| V11 | Medium | Quarto Futurist artwork dominates content | Futurist Quarto render | Open |
| V12 | Medium | Unintended generic blue links in De Stijl | De Stijl reference and components | Open |

## Family and dialect acceptance ledger

All 43 skins are included. Each row remains open until each named skin has individually reviewed light/dark, Whisper/Standard/Costume, responsive, component and demo evidence. The family-level recommendations supplement existing authoritative era specifications, not replace them.

| Family and skins | Art direction | Status |
| --- | --- | --- |
| art-nouveau (default, botanical, architectural) | Refine botanical/whiplash linework; distinguish organic poster from structural ironwork; avoid circular generic motifs. | Headline change committed; visual review pending |
| arts-and-crafts (default, willow, book) | Flat woven foliage, repeating textile rhythm; letterpress, initials, double rules and reading margins; distinguish from Nouveau. | Open |
| bauhaus | Extend asymmetric geometry, modular typography and square functional controls to data and navigation; preserve excellent compositions. | Open |
| constructivist (default, spatial, typographic, montage) | Separate spatial beams, type-led composition and layered montage; differentiate from Futurist motion. | Open |
| de-stijl | Orthogonal grid, color planes, consistent rules, theme-aware links and smaller control geometry. | Open |
| deco (default, streamline, riviera) | Preserve luxury and restrained steps; streamline horizontal motion; Riviera travel-poster identity. | CTA cascade change committed; other findings open |
| folklore (default, woodland, cottage, traditional) | Sophisticated storybook illustration; forest silhouettes, domestic textiles, bilateral folk rhythm; integrate artwork and content. | Quarto masthead min-height change committed; other findings open |
| futurist (default, mechanical, typographic, aero) | Directional energy, engineering geometry, dynamic type, swept forms; reduce dominant mechanical art; distinguish from Constructivist and Deco. | Open |
| groovy (default, liquid) | Preserve benchmark; reduce repetitive contours; Liquid fluid rather than floral; maintain Whisper identity. | Open |
| mcm-atomic (default, mcm, atomic, organic) | Restrict competing starbursts and orbits; distinguish warm furniture-inspired MCM, optimistic Googie Atomic and sculptural Organic. | Open |
| memphis (default, new-wave) | Reduce confetti and patterned functional surfaces; emphasize unexpected geometry; New Wave editorial type. | Open |
| neon (default, synthwave, miami) | Reserve glow for emphasis; verify alert containment; retain grid atmosphere; Miami light pastels rather than dark glow. | Open |
| neutral | Improve contemporary type, alignment, spacing, surface depth and enterprise polish. | Open |
| nordic (default, botanical-pop, minimal, folk) | Warm function, graphic botanical forms, proportion-led minimalism, traditional folk rhythm; differentiate from Neutral and Folklore. | Open |
| pop-art | Use bold print-registration and halftones selectively; refine dense layouts and ordinary borders. | Open |
| swiss | Strengthen modular grids, alignment, restrained red accents and data presentation. | Open |
| victorian (default, parlor) | Formal engraved ornament and serif hierarchy versus warm literary Parlor; distinguish from Deco. | Open |

## Component acceptance ledger

All 61 registered components below require current render review across applicable states, skins, modes, fidelity and density. The historical report above does not close these items.

### Forms and controls

| Component | Finding / required action | Status |
| --- | --- | --- |
| button | Proportion, secondary action, icon alignment | Open |
| icon-button | Icon weight and silhouette | Open |
| checkbox | Selection visibility and distinction from radio | Open |
| radio | Circular selection and era geometry | Open |
| switch | Track/thumb proportions and active state | Open |
| slider | Track and handle design | Open |
| text-field | Padding, label spacing, focus | Open |
| textarea | Field consistency and geometry | Open |
| number-field | Integrated increment controls | Open |
| select | Indicator visibility and alignment | Open |
| combobox | Input, suggestion and selection consistency | Open |
| search | Integrated icon and clear control | Open |
| file-drop | Drop hierarchy and state | Open |
| filter-group | Grouping and active filters | Open |
| segmented | Selected state consistent with tabs | Open |

### Surfaces and navigation

| Component | Finding / required action | Status |
| --- | --- | --- |
| card | Ordinary versus featured hierarchy | Open |
| accordion | Indicator and spacing | Open |
| dialog | Vertical space and action alignment | Open |
| sheet | Page integration | Open |
| popover | Trigger/panel relationship | Open |
| tooltip | Readable restrained framing | Open |
| menu | Spacing, separators and selection | Open |
| tabs | Selection emphasis | Open |
| nav-rail | Hierarchy and active state | Open |
| breadcrumb | Quiet separators and theme links | Open |
| pagination | Alignment and selected/disabled states | Open |
| toolbar | Grouped actions and separators | Open |
| split | Divider and pane alignment | Open |
| shelf | Content framing and titles | Open |
| density | Intelligent compact spacing | Open |
| stepper | Completed/current/future states | Open |
| tree | Indentation, branches and selection | Open |
| link | Palette and interaction states | Open |

### Data and content

| Component | Finding / required action | Status |
| --- | --- | --- |
| chart | Typography, grid and readable palettes | Open |
| stat | Numerical type and trends | Open |
| table | Header hierarchy, numeric alignment, dense layout | Open |
| list | Separators, type and selected rows | Open |
| meter | Track/fill balance | Open |
| progress | Determinate/indeterminate distinction | Open |
| badge | Emphasis, size and shape | Open |
| chip | Era geometry | Open |
| avatar | Borders and initials | Open |
| product-card | Image/title/price/action hierarchy | Open |
| media-card | Image proportions and captions | Open |
| price | Amount/currency/discount hierarchy | Open |
| rating | Recognizable icons | Open |
| code | Mono legibility and restrained copy action | Open |
| countdown | Numerical character | Open |

### Time and scheduling

| Component | Finding / required action | Status |
| --- | --- | --- |
| calendar | Grid and date selection | Open |
| date-picker | Field/calendar consistency | Open |
| date-range | Start/end/interior clarity | Open |
| time-picker | Form and number alignment | Open |
| week-schedule | Event colors, divisions, density | Open |
| agenda | Reading rhythm and metadata | Open |
| timeline | Era-aware line and markers | Open |

### Feedback and decorative

| Component | Finding / required action | Status |
| --- | --- | --- |
| alert | Severity hierarchy and ornament containment | Open |
| toast | Distinction from cards | Open |
| empty-state | Illustration/type/action hierarchy | Open |
| skeleton | Match final geometry | Open |
| typing-indicator | Restrained presentation | Open |
| ornament-divider | Artwork quality | Open |

## Cross-cutting acceptance gates

| Gate | Required evidence | Status |
| --- | --- | --- |
| Baseline | Latest main, registry counts and workflow status | Metadata verified; current renders missing |
| Concrete defects | Reproduce and fix historical defects, or demonstrate already fixed | Partial source changes; verification pending |
| Art direction | Distinct visual grammar for all families and dialects | Open |
| Fidelity | Recognizable Whisper, branded Standard, integrated Costume | Open |
| Typography | Display/body/numeric hierarchy, wrapping, fonts, alignment | Partial headline change; open |
| Artwork | SVG craft, historic appropriateness, restraint, optimized assets | Open |
| Applications | Review every demo; real layouts, responsive density and hierarchy | Partial shared mobile and Folklore changes; open |
| Responsive | 320/390/430/768/1024/1440/1920 and landscape where applicable | Open |
| Comparative review | Identical-content and grayscale dialect comparisons | Open |
| Accessibility | WCAG AA contrast, focus, semantic states, keyboard, zoom, reduced motion | Open |
| Performance | Before/after bundle, dependency, build and render metrics | Open |
| Visual verification | Rendered contact sheets inspected; exact coverage and before/after evidence | Open |
| Independent review | Evidence-backed rubric by family/dialect; no invented scores | Open |
| Integration | Required CI green, visual review, merge and main verification | Pending |
 
## Verification protocol

For each row, record baseline source revision, specific reproduction, severity, change/commit, actual screenshot path or workflow artifact, automated result, visual review result and outstanding concerns. Mark already-fixed findings only with current evidence. Do not alter visual baselines to conceal regressions. Continue through all registered cases, without adding eras, components or runtime dependencies. A 9/10 artistic score is a goal, not a measured test result.

## Initial commits

- `df0df0742b9e0b325a77490bfe74d39feb70911c`: remove unlayered Deco anchor color override.
- `a8134cc7f146c4ed164c71eb32bf5510d9c8b4b2`: column-relative sizing for architectural reference headings.
- `5994d4085897b1e9d34b4c53c0c010f1cdb973fe`: regression assertion against word fragmentation and overflow.
- `7aaaa84a2747dee9de16862c610b13427f398cf0`: compact mobile theme controls and flexible toolbar titles.
- `12bcebcae2e7eceaa97bf58635ab93e9328e613d`: stop forcing editorial masthead height on Folklore.
- `6e955f5ec04fa292ac7f34dcc9cec636f310d4c5`: CTA color parity regression assertion.

## Subsequent implementation and validation

- PR #67 merged into main at `fedd1eebe8bc9465f8c65296366f3026df26555e`. Full PR CI passed (core, visual, sites, integration, compatibility and aggregate build). Includes Atomic/MCM/Organic, Memphis and Neon generator updates and regression tests. Bundle 636,191 bytes, below the unchanged 636,616-byte hard cap. New render evidence: [isolated review branch](https://github.com/groovster-ui/groovster/tree/d00248ee22fda18d97657e4cde027716417d2f26/art-direction-review). Eight targeted desktop/mobile renders inspected; this is not exhaustive component certification.
- Third batch: De Stijl word fragmentation addressed and browser-tested at 320, 390, 768, 1280 and 1920px; Riviera artwork made visible; Folklore artwork fits its plate; Neutral and Parlor spacing improved; Futurist artwork extends to full desktop hero height. [Generation and targeted browser checks passed](https://github.com/groovster-ui/groovster/actions/runs/48068552712). Twelve new targeted renders inspected. Remaining issues: Riviera still crops lower artwork at wide ratios; Futurist mobile artwork is too narrow. Full CI and final review pending for this batch.

- Fourth/fifth batches: native select indicator restored and enhanced select chevron added; Neutral checkbox shape and De Stijl radio geometry distinguished; progress/meter geometry follows era track tokens; stat alignment and numeric delta typography; Constructivist empty-state decoration no longer crosses text and nav marker reduced; MCM/Organic buttons lose Atomic starburst. Riviera poster crop and Futurist mobile stage width corrected and two fresh renders inspected. [Generation, size, and targeted selection tests passed](https://github.com/groovster-ui/groovster/actions/runs/48069555161). PR #68's earlier full CI failed the Neutral gradient contract; restored restrained surface gradient and added dense page test to generation workflow. [Verification](https://github.com/groovster-ui/groovster/actions/runs/48071854719). Full PR CI and fresh component visual review still required.

- Sixth batch: Nordic default receives distinct restrained artwork instead of reusing Botanical Pop flowers; responsive Nordic stage width corrected. Pop Art ordinary cards use reduced border weights and no registration shadow, retained on raised cards and dialogs; Pop Art editorial stage fills available height. Liquid card ornamentation and modernist statistics refined. [Generation, size, targeted browser and era contracts passed](https://github.com/groovster-ui/groovster/actions/runs/48072218385). Six desktop/mobile renders inspected. Remaining Liquid fan specificity issue recorded for next batch. Full PR CI and component-by-component review pending.

- Seventh batch: compact calendar header and numerical alignment, calendar cells insulated from generic table padding, integrated number field controls, search clear visibility, and shared application CSS consolidation. [Generation and targeted browser checks passed](https://github.com/groovster-ui/groovster/actions/runs/48072993492); raw aggregate CSS is now 631,257 bytes (5,359 below hard ceiling), gzip 94,376, Brotli 63,928. [Inspected narrow Deco calendar](https://github.com/groovster-ui/groovster/blob/985dd3e4fd9980fa9aa1c518e6ffa812584447d3/art-direction-review/calendar-deco-narrow.jpg). Full component state and standalone-import review pending.

- Eighth batch: Art Nouveau Botanical uses its own asymmetric vine and no medallion; default medallion is subdued and architectural ironwork is no longer cropped by shared recipe stage height. Arts & Crafts Willow has continuous opposing boughs, and Book has a narrower title-page layout and restrained typography. [Generation and targeted browser/era checks passed](https://github.com/groovster-ui/groovster/actions/runs/48073546573). Six fresh desktop/mobile images inspected. Remaining concern: Botanical flower and vine are visually disconnected and mobile art occupies substantial vertical space. Full PR CI pending. PR #70 additionally includes a calendar geometry regression across registered skins, both modes, all bands and two widths; results pending.

- Ninth batch: distinct default Folklore landscape and Futurist speed poster; Mechanical illustration unclipped; Riviera quieter modes no longer reserve empty illustration space; Botanical Nouveau mobile hero shortened and disconnected flower removed. Standard expansion-family hero uses an accent rule. [Generation, size, and targeted browser/fidelity checks passed](https://github.com/groovster-ui/groovster/actions/runs/48074494564). [Six fresh renders inspected](https://github.com/groovster-ui/groovster/tree/e39b4fc887022a182f221c4ece7c98c8374292e8/art-direction-review). Folklore's centered plate still has large solid side margins; further composition refinement warranted. PR #70 passed full CI, including calendar geometry coverage, and merged at `acedb6a17f6963bc05102d71c7ba20184eae5921`.

- Tenth batch: compact single-row appearance controls with pressed state, four-column desktop/two-column mobile dashboard, wide alert/camera panels, explicit unavailable camera preview, responsive mail and admin navigation, flexible chat composer, market gutters, smaller reference app mastheads and no forced equal-height generic application cards. Expanded dense app checks to every application at 390px and added appearance-control height and dashboard column assertions. [Targeted render workflow](https://github.com/groovster-ui/groovster/actions/runs/48076447804). Full CI and new screenshot inspection pending. PR #71 passed full CI and merged at `16bafbb8ccecc024a6340e1d5241a007734ab0cd`.

- Tenth batch follow-up: [eight fresh dense application renders inspected](https://github.com/groovster-ui/groovster/tree/9b631d183507a4683db982904e21e9e7bc475259/art-direction-review). Identified unbalanced dashboard rows and missing product/poster artwork; consolidated camera history and loading state, reduced placeholder height, aligned four primary metrics, made alert span the dashboard, added seven original local SVG product illustrations and reused three appropriate product and three streaming illustrations. Corrected watch-button contrast and price margins. Added broken-image detection to dense app tests. [New render run](https://github.com/groovster-ui/groovster/actions/runs/48077289996) pending. PR #72 passed full CI and merged at `02a472e5b1b84f3f7758626bca6baea854361d71`. [Full current component matrix](https://github.com/groovster-ui/groovster/actions/runs/48076795443) started on separate audit branch from the first app-composition candidate, with all 24 axes and seven sheet groups; this remains pending and is not visual certification.

- Fresh [full component matrix](https://github.com/groovster-ui/groovster/actions/runs/48076795443) completed: 62,952/62,952 cases, zero reported overflow/empty cells and zero recorded focus misses. Seven groups of 61 sheets captured. This is automated evidence from the first application candidate, not exhaustive visual review. PR #73 full CI found an invalid accessible name on the generic loading container across 34 era/mode pairs and contrast issues in four dark modes. Corrected loading semantics and paired camera placeholder foreground/surface; enhanced axe diagnostics. Reverification pending.

- Eleventh batch: PR #73 passed all suites after loading-status semantics and dark placeholder contrast corrections, and merged at `39803abab5b9410847adaa14621815f05dd2d638`. Reviewed 18 additional current-matrix sheets (12 light identity, 6 dark costume) and four revised app screenshots. Styled native file upload with era action tokens, refined timeline and agenda, moved Constructivist/expansion dialog rules away from headings, and removed remaining Atomic stars from MCM/Organic buttons, dialogs and toasts. Consolidated repeated app defaults to preserve hard CSS budget. The large Neon frame on the accordion contact sheet came from an audit-only static-position dialog override; fixed fixture to position relative, and new dialog sheet confirms containment. [Generation, performance and targeted tests passed](https://github.com/groovster-ui/groovster/actions/runs/48348559131); [six revised component sheets inspected](https://github.com/groovster-ui/groovster/tree/3556fbd2f491e8fac520011ee7bde18d2ff063e4/art-direction-review/components/sheets/identity). Remaining: file upload filename truncation at narrow widths, Miami dark palette, week schedule navigation, broader review and full CI. Focus check in existing matrix covers identity axis, not all interaction states.

- Twelfth batch: Miami light and dark palettes corrected, with matching field and accent tokens. Narrow week schedule navigation now uses a three-column header and scroll snapping; native file upload control text fits more comfortably. [Targeted generation and browser tests passed](https://github.com/groovster-ui/groovster/actions/runs/48349361931). [Five dark contact sheets inspected](https://github.com/groovster-ui/groovster/tree/4196576b6bee928a39fe02c7634f1e7493d69991/art-direction-review/components/sheets/dark), covering week schedule, text field, tabs, accordion and file drop across all 43 skins. Miami has a visibly distinct dark palette; week header controls align; escaped Neon frame is gone; file picker text fits. The targeted report measured 516 cases but incorrectly listed 6192 expected because an ad hoc workflow filtered axes without changing report metadata. Do not count this report as a complete matrix. Full CI pending.

## Current reconciliation — 2026-12-09

The original per-item tables above describe the initial baseline. They are not current completion claims. Use this reconciliation and subsequent evidence to track closure. Eight remediation PRs (#67–#74) have merged; #74 passed every required CI suite and merged at `25044d944473d7f519b568566f762943017f8eef`. #75 and #76 remain pending.

| Defect | Current evidence | Remaining acceptance work |
| --- | --- | --- |
| V01 | Headline wrapping fixed and De Stijl range test added | Review all architectural heading variants at every required width |
| V02 | CTA cascade corrected with regression test and merged CI | Confirm all CTA variants in current rendered references |
| V03 | Atomic and Memphis ornament reduced; MCM/Organic alternatives and calmer surfaces | Inspect all density and fidelity combinations |
| V04 | Fresh escaped frame traced to static-position audit fixture; corrected and new accordion sheet inspected | Verify actual alert/dialog containment in interactive contexts |
| V05 | Dense app dashboard restructured; revised desktop/mobile screenshots inspected; #73 merged | Review remaining dashboard/application themes and states |
| V06 | Compact appearance bar, responsive grids and reduced hero heights; #73 merged | 320/430/768/1024/1920 and landscape review |
| V07 | Angular controls and selection geometry refined | All component geometries across angular eras |
| V08 | Stat, calendar, agenda, timeline numerical refinements | Chart, table, countdown and price review |
| V09 | New dialect artwork and market illustrations, repeated app CSS deduplicated | Full artwork inventory and grayscale evaluation |
| V10 | Folklore hero height fixed; remaining centered-plate side margins | Composition review and correction |
| V11 | Futurist hero layering/mobile stage adjusted and inspected | All Futurist dialects in reference applications |
| V12 | De Stijl palette and native selection geometry refined | Verify link tokens, states and contrast in current references |

| Acceptance gate | Status |
| --- | --- |
| Baseline | Recorded; refresh after each integration |
| Concrete defects | 12 tracked; not all visually closed |
| Art direction | All 17 families represented; not all 43 skins signed off |
| Fidelity | Three bands exercised in full canonical matrix; artistic review partial |
| Typography | Several targeted fixes verified; full state audit incomplete |
| Artwork | New original SVGs and dialect refinement; inventory incomplete |
| Applications | Seven dense apps tested at two widths; all 81 catalog demos not yet reviewed |
| Responsive | Two matrix widths, targeted additional widths; landscape incomplete |
| Comparative review | Grayscale audit support added in #76; evidence pending |
| Accessibility | CI green on #74; all-axis focus audit initiated, not complete |
| Performance | #74 targeted bundle 620578 bytes raw, 93216 gzip, 64023 Brotli; no budget increase or runtime dependency |
| Visual verification | Canonical 62952/62952 on earlier candidate, zero recorded issues; manual review partial, focus identity-only |
| Independent review | No defensible 9/10 score yet; full rubric requires evidence |
| Integration | #67–#74 merged; later PRs and latest main verification pending |

Audit improvements in #76 remove inaccurate subset denominators, assert exact matrix accounting, and provide optional expanded-state, grayscale and all-axis focus capture. Expanded fixture renders are visual evidence, not behavioral tests. [Isolated evidence branch](https://github.com/groovster-ui/groovster/tree/audit/acceptance-evidence-20261209) runs these options. No percentage of the original assignment is inferred from render count alone.

- Updated 2026-12-09: #75 passed full CI and merged at `5aa43db0c96e71ae6267ffc36990b4a8481b034b`. Expanded acceptance evidence [run 48350373956](https://github.com/groovster-ui/groovster/actions/runs/48350373956) completed with 62,952/62,952 canonical cases and focus measurement on all 24 axes; 3,096/3,096 expanded fixture cases for menu, combobox, popover; 5,246/5,246 two-axis comparison cases. No reported overflow, empty cell or focus-outline misses. Focus check measures elements that actually receive programmatic focus, not exhaustive keyboard sequences. Five grayscale sheets inspected (button, card, stat, chart, link); visual similarities remain across some dialects. [Catalog responsive run](https://github.com/groovster-ui/groovster/actions/runs/48350677153) measured 648/648 cases (81 demos × eight viewports), four overflow findings in Atomic showcase, no broken images or page errors reported. PR #77 fixes grid sizing, tab intrinsic width and action wrapping, adds regression at eight widths in both modes. Stijlhuis breadcrumb anchors lacked ew-link classes, allowing browser-default link colors; assigned classes and added color-parity regression. Both fixes await CI. Screenshots are not exhaustive artistic sign-off.
