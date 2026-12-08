## Combobox (`ew-combobox`)

Text input that filters a listbox. Select remains the closed native list.

HTML:
```html
<div class="ew-combobox"><label class="ew-combobox__label" for="who">Assignee</label><input id="who" class="ew-combobox__control" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false"><ul class="ew-combobox__list" role="listbox" hidden><li class="ew-combobox__option" role="option">Ada Lovelace</li></ul></div>
```

CSS: @groovster/css/combobox.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: combobox
Do: Use a closed ew-select when the user must pick from a fixed list.
Don't: Do not use a combobox for a command palette without a dialog around it.
