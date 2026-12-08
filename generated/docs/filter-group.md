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

- Role: group
- Use native details and summary semantics. The summary supplies the disclosure label; do not add a separate aria-expanded state.

## Do

- Keep markup era-neutral and set data-era on an ancestor.

## Don't

- Do not restyle this with a display face or uppercase tracking.
