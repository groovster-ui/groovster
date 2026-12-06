## Filter group (`ew-filter-group`)

Collapsible filter with counts and a show-more control.

HTML:
```html
<details class="ew-filter-group" open><summary>Color</summary><div class="ew-filter-group__row"><span>Red</span><span>4</span></div></details>
```

CSS: @groovster/css/filter-group.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: region
Do: Keep markup era-neutral and set data-era on an ancestor.
Don't: Do not restyle this with a display face or uppercase tracking.
