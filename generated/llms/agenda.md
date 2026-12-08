## Agenda (`ew-agenda`)

One day's appointments, with a named empty state when the day is open.

HTML:
```html
<ew-agenda class="ew-agenda" value="2026-12-08" locale="en">
  <ul class="ew-agenda__sources">
    <li class="ew-agenda__event" data-date="2026-12-08" data-time="09:30">Cut</li>
  </ul>
</ew-agenda>
```

CSS: @groovster/css/agenda.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: region
Do: Filter sources to the value date.
Don't: Do not remove the empty message and leave a blank region.
