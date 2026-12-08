## Time picker (`ew-time-picker`)

Native time input with optional slots. Slot labels can be formatted with Intl.

HTML:
```html
<ew-time-picker class="ew-time-picker" locale="en">
  <label class="ew-time-picker__label" for="when">Time</label>
  <input id="when" class="ew-time-picker__control" type="time" value="09:30" step="1800">
  <div class="ew-time-picker__slots" role="listbox" aria-label="Times">
    <button type="button" class="ew-time-picker__slot" role="option" data-time="09:30">9:30 AM</button>
  </div>
</ew-time-picker>
```

CSS: @groovster/css/time-picker.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: group
Do: Use input type=time for the submitted value.
Don't: Do not build a custom clock when the native time input is enough.
