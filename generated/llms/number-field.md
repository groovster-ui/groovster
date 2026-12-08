## Number field (`ew-number-field`)

Native number input with decrease and increase buttons.

HTML:
```html
<div class="ew-number-field"><label class="ew-number-field__label" for="seats">Seats</label><button type="button" class="ew-number-field__step" data-step="down" aria-label="Decrease seats">-</button><input id="seats" class="ew-number-field__control" type="number" min="1" max="20" value="4"><button type="button" class="ew-number-field__step" data-step="up" aria-label="Increase seats">+</button></div>
```

CSS: @groovster/css/number-field.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: spinbutton
Do: Keep type=number so the value still steps without the buttons.
Don't: Do not use a range slider when the user must type an exact integer.
