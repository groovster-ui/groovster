## Product card (`ew-product-card`)

Fixed-ratio listing with a two-line title and a price.

HTML:
```html
<div class="ew-product-card"><div class="ew-product-card__media"></div><h3 class="ew-product-card__title">Ceramic lamp</h3><p class="ew-price ew-product-card__price">$36</p><p class="ew-product-card__meta">In stock</p></div>
```

CSS: @groovster/css/product-card.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: region
Do: Keep markup era-neutral and set data-era on an ancestor.
Don't: Do not restyle this with a display face or uppercase tracking.
