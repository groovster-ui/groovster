## Toast (`ew-toast`)

Transient notification region. CSS chrome; live region polite by default.

HTML:
```html
<ew-toast-region class="ew-toast-region" aria-live="polite"><div class="ew-toast" role="status" data-variant="info"><strong class="ew-toast__title">Saved</strong><p class="ew-toast__body">Draft stored on this device.</p></div></ew-toast-region>
```

CSS: @groovster/css/toast.css + @groovster/css/eras/<era>.css
Variants: variant=info|success|warning|danger(default:info)
Sizes: sm|md|lg (default md)
ARIA: status / alert
Do: Use a live region.
Don't: Don't stack critical errors only as toasts.
