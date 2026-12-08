## Week schedule (`ew-week`)

Seven-day schedule with event buttons, an empty day label, and previous or next week.

HTML:
```html
<ew-week class="ew-week" value="2026-12-08" locale="en" week-start="1">
  <ul class="ew-week__sources">
    <li class="ew-week__event" data-date="2026-12-08" data-time="09:30">Cut</li>
  </ul>
</ew-week>
```

CSS: @groovster/css/week-schedule.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: grid
Do: Set week-start to 0–6 or omit it to follow the locale.
Don't: Do not leave an empty day unlabeled.
