## Accordion (`ew-accordion`)

Stacked disclosures built from native details and summary.

HTML:
```html
<div class="ew-accordion"><details class="ew-accordion__item" open><summary class="ew-accordion__trigger">Access</summary><div class="ew-accordion__panel"><p>Admins invite people.</p></div></details><details class="ew-accordion__item"><summary class="ew-accordion__trigger">Billing</summary><div class="ew-accordion__panel"><p>Seats renew monthly.</p></div></details></div>
```

CSS: @groovster/css/accordion.css + @groovster/css/eras/<era>.css
Variants: variant=multiple|single(default:multiple)
Sizes: sm|md (default md)
ARIA: group
Do: Keep markup era-neutral and set data-era on an ancestor.
Don't: Do not replace details with a custom disclosure widget.
