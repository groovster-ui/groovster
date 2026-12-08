# Week schedule

> Generated from `spec/components/week-schedule.json`. Do not hand-edit.

Seven-day schedule with event buttons, an empty day label, and previous or next week.

## Canonical HTML

```html
<ew-week class="ew-week" value="2026-12-08" locale="en" week-start="1">
  <ul class="ew-week__sources">
    <li class="ew-week__event" data-date="2026-12-08" data-time="09:30">Cut</li>
  </ul>
</ew-week>
```

## Imports

- `@groovster/css/week-schedule.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: grid
- Each day is a grid cell. Events inside are buttons. An empty day says Open, not a blank cell.

## Do

- Set week-start to 0–6 or omit it to follow the locale.
- Give every event a data-date.

## Don't

- Do not leave an empty day unlabeled.
