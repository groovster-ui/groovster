# Split pane

> Generated from `spec/components/split.json`. Do not hand-edit.

Two-column app split that stacks under 800px. An optional separator resizes the panes.

## Canonical HTML

```html
<div class="ew-split"><div class="ew-split__side"><p>Notes</p></div><div class="ew-split__main"><p>The piece on the table.</p></div></div>
```

## Imports

- `@groovster/css/split.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: group
- The side and main regions need their own labels when they are navigation or main. A separator uses role=separator and aria-valuenow.

## Do

- Keep markup era-neutral and set data-era on an ancestor.
- Use ew-split with a separator when the panes should resize. A plain div stays static.

## Don't

- Do not restyle this with a display face or uppercase tracking.
