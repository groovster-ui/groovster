## Date picker (`ew-date-picker`)

Native date input plus a calendar popover for events, disabled days, and keyboard month navigation.

HTML:
```html
<ew-date-picker class="ew-date-picker">
  <label class="ew-date-picker__label" for="appt">Date</label>
  <input id="appt" class="ew-date-picker__native" type="date" value="2026-12-06">
</ew-date-picker>
```

CSS: @groovster/css/date-picker.css + @groovster/css/calendar.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: group
Do: Submit the native date input.
Don't: Do not replace the native input with a text field that reimplements date parsing.
