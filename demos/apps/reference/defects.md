# Defects the reference applications exposed

Waxroom, Quarto, and Vitrine use one HTML tree and the shared era components. These are the library and layout problems that showed up in the browser.

## The `hidden` attribute did not hide components

`.ew-empty-state` and `.ew-product-card` set `display: grid` inside `@layer components`. That author rule wins against the user-agent `[hidden]` rule in the Chromium build used here, which does not mark `display: none` as important. Vitrine set `hidden` on filtered products and on the empty state. The shop still drew every object, and it also drew "No objects match" under a full catalog.

The overrides layer now includes:

```css
.ew-root [hidden]:not([hidden="until-found"]) { display: none !important; }
```

`hidden="until-found"` is left alone. The reference test checks computed `display`, not only the DOM property, so a filter that fails to paint as hidden fails the test.

## Checkbox and radio inputs are a 1px hit target

`.ew-checkbox__control` and `.ew-radio__control` are absolutely positioned at 1×1 pixel. The painted box or disc is the next sibling and receives the pointer hit aimed at the input. Clicking or tapping the label still toggles the control, and that is how these apps operate the filters, variants, and the fictional-checkout acknowledgement. The painted control was not restyled: a hit-target change would touch every era, and label activation is the path these pages use.

## The listening-room transport covered the record

The playback bar is `position: sticky; bottom: 0`. On the album page it sat over the cover and the play actions. On a narrow viewport the bar stacked into four rows and covered the hero. The listening-room hero is shorter than the magazine hero, the narrow bar is two columns, and the shell keeps bottom padding so the last track can scroll clear of the bar.

On a narrow viewport the rail and the toolbar were both `position: sticky; top: 0`, so the toolbar covered the rail after the page scrolled. The toolbar now sticks below the rail.
