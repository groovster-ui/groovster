# Time picker

> Generated from `spec/components/time-picker.json`. Do not hand-edit.

Native time input with optional slots. Slot labels can be formatted with Intl.

## Canonical HTML

```html
<ew-time-picker class="ew-time-picker" locale="en">
  <label class="ew-time-picker__label" for="when">Time</label>
  <input id="when" class="ew-time-picker__control" type="time" value="09:30" step="1800">
  <div class="ew-time-picker__slots" role="listbox" aria-label="Times">
    <button type="button" class="ew-time-picker__slot" role="option" data-time="09:30">9:30 AM</button>
  </div>
</ew-time-picker>
```

## Imports

- `@groovster/css/time-picker.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: group
- The native time input is the value. Slots are an optional listbox and copy their time into that input.

## Do

- Use input type=time for the submitted value.
- Give the slot list an accessible name.

## Don't

- Do not build a custom clock when the native time input is enough.
