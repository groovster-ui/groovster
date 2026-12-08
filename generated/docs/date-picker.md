# Date picker

> Generated from `spec/components/date-picker.json`. Do not hand-edit.

Native date input plus a calendar popover for events, disabled days, and keyboard month navigation.

## Canonical HTML

```html
<ew-date-picker class="ew-date-picker">
  <label class="ew-date-picker__label" for="appt">Date</label>
  <input id="appt" class="ew-date-picker__native" type="date" value="2026-12-06">
</ew-date-picker>
```

## Imports

- `@groovster/css/date-picker.css`
- `@groovster/css/calendar.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: group
- The native date input remains the submitted value. The calendar button opens a dialog popover.

## Do

- Submit the native date input.
- Load era-elements.js so the calendar popover works.

## Don't

- Do not replace the native input with a text field that reimplements date parsing.
