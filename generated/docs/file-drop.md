# File drop

> Generated from `spec/components/file-drop.json`. Do not hand-edit.

Native file input with a drop target. ew-file-drop lists chosen names.

## Canonical HTML

```html
<div class="ew-file-drop"><label class="ew-file-drop__label" for="policy">Policy</label><input id="policy" class="ew-file-drop__control" type="file"><p class="ew-file-drop__hint">Drop a file or browse.</p><ul class="ew-file-drop__files"></ul></div>
```

## Imports

- `@groovster/css/file-drop.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: group
- The file input keeps its label. Dropping a file assigns input.files and fires change.

## Do

- Keep the native file input so choosing a file works without script.

## Don't

- Do not upload the file. This control only holds a local FileList.
