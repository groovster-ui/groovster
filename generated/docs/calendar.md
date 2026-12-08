# Calendar

> Generated from `spec/components/calendar.json`. Do not hand-edit.

Month grid with today, selection, disabled and unavailable days, event counts, and month or year navigation.

## Canonical HTML

```html
<ew-calendar class="ew-calendar" value="2026-12-06" month="2026-12" locale="en">
  <ul class="ew-calendar__sources">
    <li class="ew-calendar__event" data-date="2026-12-06">Studio visit</li>
  </ul>
</ew-calendar>
```

## Imports

- `@groovster/css/calendar.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **selection** (`data-selection`): single | range (default: single)

## ARIA

- Role: grid
- Day buttons name the date, today, event count, and disabled or unavailable state.
- Arrow keys move by day or week. PageUp and PageDown change month. Shift changes year.
- Dates are ISO civil dates and are not parsed with new Date(iso).

## Do

- Keep value, month, min, and max as YYYY-MM-DD.
- Name events in text, not only with a dot.

## Don't

- Do not parse a date-only string with new Date.
- Do not use color as the only event cue.
