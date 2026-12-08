## Rating (`ew-rating`)

Star rating with a written count.

HTML:
```html
<div class="ew-rating"><span class="ew-rating__stars" aria-label="4 out of 5"></span><span class="ew-rating__count">4</span></div>
```

CSS: @groovster/css/rating.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: region
Do: Keep markup era-neutral and set data-era on an ancestor.
Don't: Do not restyle this with a display face or uppercase tracking.
