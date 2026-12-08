# Agenda

> Generated from `spec/components/agenda.json`. Do not hand-edit.

One day's appointments, with a named empty state when the day is open.

## Canonical HTML

```html
<ew-agenda class="ew-agenda" value="2026-12-08" locale="en">
  <ul class="ew-agenda__sources">
    <li class="ew-agenda__event" data-date="2026-12-08" data-time="09:30">Cut</li>
  </ul>
</ew-agenda>
```

## Imports

- `@groovster/css/agenda.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: region
- The heading is a localized date. An empty day shows text, not a blank list.

## Do

- Filter sources to the value date.
- Keep the empty state in the document when the list is hidden.

## Don't

- Do not remove the empty message and leave a blank region.
