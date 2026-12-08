## Tree (`ew-tree`)

Single-select tree for hierarchical navigation. ew-tree adds arrow keys.

HTML:
```html
<div class="ew-tree" role="tree" aria-label="Organization"><div class="ew-tree__item" role="treeitem" aria-expanded="true" aria-selected="false" aria-label="Acme"><span class="ew-tree__label" aria-hidden="true">Acme</span><div class="ew-tree__group" role="group"><div class="ew-tree__item" role="treeitem" aria-selected="true">Studio</div></div></div></div>
```

CSS: @groovster/css/tree.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: tree
Do: Load era-elements.js and use ew-tree for keyboard navigation.
Don't: Do not build a tree from nested buttons without treeitem roles.
