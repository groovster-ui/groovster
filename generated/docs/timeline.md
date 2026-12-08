# Timeline

> Generated from `spec/components/timeline.json`. Do not hand-edit.

Chronological list of events with a time and a title.

## Canonical HTML

```html
<ol class="ew-timeline"><li class="ew-timeline__item"><time class="ew-timeline__time" datetime="2026-12-01">Dec 1</time><p class="ew-timeline__title">Role changed</p><p class="ew-timeline__body">Ada became an admin.</p></li></ol>
```

## Imports

- `@groovster/css/timeline.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: list
- Use time with a datetime. This is a record of events, not a scheduler.

## Do

- Order events from oldest to newest, or say so in the list label.

## Don't

- Do not use the timeline as a calendar or a chart axis.
