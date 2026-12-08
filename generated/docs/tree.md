# Tree

> Generated from `spec/components/tree.json`. Do not hand-edit.

Single-select tree for hierarchical navigation. ew-tree adds arrow keys.

## Canonical HTML

```html
<div class="ew-tree" role="tree" aria-label="Organization"><div class="ew-tree__item" role="treeitem" aria-expanded="true" aria-selected="false" aria-label="Acme"><span class="ew-tree__label" aria-hidden="true">Acme</span><div class="ew-tree__group" role="group"><div class="ew-tree__item" role="treeitem" aria-selected="true">Studio</div></div></div></div>
```

## Imports

- `@groovster/css/tree.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: tree
- Parents use aria-expanded. Prefer aria-label on parents and aria-hidden on the visible label so child names stay out of the parent name.

## Do

- Load era-elements.js and use ew-tree for keyboard navigation.
- Name parents with aria-label and hide the visible label so child names stay out of the parent name.

## Don't

- Do not build a tree from nested buttons without treeitem roles.
