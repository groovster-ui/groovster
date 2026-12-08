## Date range (`ew-date-range`)

Start and end native date inputs kept in sync with a range calendar.

HTML:
```html
<ew-date-range class="ew-date-range">
  <label class="ew-date-range__label" for="from">Start</label>
  <input id="from" class="ew-date-range__start" type="date" value="2026-12-06">
  <label class="ew-date-range__label" for="to">End</label>
  <input id="to" class="ew-date-range__end" type="date" value="2026-12-09">
</ew-date-range>
```

CSS: @groovster/css/date-range.css + @groovster/css/calendar.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: group
Do: Keep both values as date-only ISO strings.
Don't: Do not invent a third control for the submitted range.
