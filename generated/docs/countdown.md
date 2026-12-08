# Countdown

> Generated from `spec/components/countdown.json`. Do not hand-edit.

Time left, with an urgent state that is not colour alone.

## Canonical HTML

```html
<div class="ew-countdown">02:14</div>
```

## Imports

- `@groovster/css/countdown.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: region
- Countdown uses the shared app class. Pair a written label with any icon.

## Do

- Keep markup era-neutral and set data-era on an ancestor.

## Don't

- Do not restyle this with a display face or uppercase tracking.
