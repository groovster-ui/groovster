# Date range

> Generated from `spec/components/date-range.json`. Do not hand-edit.

Start and end native date inputs kept in sync with a range calendar.

## Canonical HTML

```html
<ew-date-range class="ew-date-range">
  <label class="ew-date-range__label" for="from">Start</label>
  <input id="from" class="ew-date-range__start" type="date" value="2026-12-06">
  <label class="ew-date-range__label" for="to">End</label>
  <input id="to" class="ew-date-range__end" type="date" value="2026-12-09">
</ew-date-range>
```

## Imports

- `@groovster/css/date-range.css`
- `@groovster/css/calendar.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: group
- Two native date inputs hold the range. The calendar uses data-selection=range.

## Do

- Keep both values as date-only ISO strings.
- Swap the ends when the second date is earlier.

## Don't

- Do not invent a third control for the submitted range.
