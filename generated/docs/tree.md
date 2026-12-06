# Tree

> Generated from `spec/components/tree.json`. Do not hand-edit.

Single-select tree for hierarchical navigation. ew-tree adds arrow keys.

## Canonical HTML

```html
<div class="ew-tree" role="tree" aria-label="Organization"><div class="ew-tree__item" role="treeitem" aria-expanded="true" aria-selected="false" aria-labelledby="org"><span class="ew-tree__label" id="org">Acme</span><div class="ew-tree__group" role="group"><div class="ew-tree__item" role="treeitem" aria-selected="true">Studio</div></div></div></div>
```

## Imports

- `@groovster/css/tree.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: tree
- Parents use aria-expanded. Point aria-labelledby at the label so the name excludes child text.

## Do

- Load era-elements.js and use ew-tree for keyboard navigation.

## Don't

- Do not build a tree from nested buttons without treeitem roles.
