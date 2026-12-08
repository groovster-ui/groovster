# Number field

> Generated from `spec/components/number-field.json`. Do not hand-edit.

Native number input with decrease and increase buttons.

## Canonical HTML

```html
<div class="ew-number-field"><label class="ew-number-field__label" for="seats">Seats</label><button type="button" class="ew-number-field__step" data-step="down" aria-label="Decrease seats">-</button><input id="seats" class="ew-number-field__control" type="number" min="1" max="20" value="4"><button type="button" class="ew-number-field__step" data-step="up" aria-label="Increase seats">+</button></div>
```

## Imports

- `@groovster/css/number-field.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: spinbutton
- The input is type=number. Arrow keys step it. Buttons call stepDown and stepUp.

## Do

- Keep type=number so the value still steps without the buttons.

## Don't

- Do not use a range slider when the user must type an exact integer.
