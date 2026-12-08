# Product card

> Generated from `spec/components/product-card.json`. Do not hand-edit.

Fixed-ratio listing with a two-line title and a price.

## Canonical HTML

```html
<div class="ew-product-card"><div class="ew-product-card__media"></div><h3 class="ew-product-card__title">Ceramic lamp</h3><p class="ew-price ew-product-card__price">$36</p><p class="ew-product-card__meta">In stock</p></div>
```

## Imports

- `@groovster/css/product-card.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: region
- Product card uses the shared app class. Pair a written label with any icon.

## Do

- Keep markup era-neutral and set data-era on an ancestor.

## Don't

- Do not restyle this with a display face or uppercase tracking.
