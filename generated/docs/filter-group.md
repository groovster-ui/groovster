# Filter group

> Generated from `spec/components/filter-group.json`. Do not hand-edit.

Collapsible filter with counts and a show-more control.

## Canonical HTML

```html
<details class="ew-filter-group" open><summary>Color</summary><div class="ew-filter-group__row"><span>Red</span><span>4</span></div></details>
```

## Imports

- `@groovster/css/filter-group.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: region
- Filter group uses the shared app class. Pair a written label with any icon.

## Do

- Keep markup era-neutral and set data-era on an ancestor.

## Don't

- Do not restyle this with a display face or uppercase tracking.
