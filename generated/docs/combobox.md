# Combobox

> Generated from `spec/components/combobox.json`. Do not hand-edit.

Text input that filters a listbox. Select remains the closed native list.

## Canonical HTML

```html
<div class="ew-combobox"><label class="ew-combobox__label" for="who">Assignee</label><input id="who" class="ew-combobox__control" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false"><ul class="ew-combobox__list" role="listbox" hidden><li class="ew-combobox__option" role="option">Ada Lovelace</li></ul></div>
```

## Imports

- `@groovster/css/combobox.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: combobox
- Focus stays on the input. ew-combobox filters options and sets aria-activedescendant.

## Do

- Use a closed ew-select when the user must pick from a fixed list.

## Don't

- Do not use a combobox for a command palette without a dialog around it.
