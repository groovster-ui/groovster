## Calendar (`ew-calendar`)

Month grid with today, selection, disabled and unavailable days, event counts, and month or year navigation.

HTML:
```html
<ew-calendar class="ew-calendar" value="2026-12-06" month="2026-12" locale="en">
  <ul class="ew-calendar__sources">
    <li class="ew-calendar__event" data-date="2026-12-06">Studio visit</li>
  </ul>
</ew-calendar>
```

CSS: @groovster/css/calendar.css + @groovster/css/eras/<era>.css
Variants: selection=single|range(default:single)
Sizes: sm|md (default md)
ARIA: grid
Do: Keep value, month, min, and max as YYYY-MM-DD.
Don't: Do not parse a date-only string with new Date.
