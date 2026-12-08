## Progress (`ew-progress`)

Task progress using the native progress element, including indeterminate.

HTML:
```html
<div class="ew-progress"><label class="ew-progress__label" for="job">Import</label><progress id="job" class="ew-progress__bar" max="100" value="40">40%</progress></div>
```

CSS: @groovster/css/progress.css + @groovster/css/eras/<era>.css
Variants: variant=determinate|indeterminate(default:determinate)
Sizes: sm|md (default md)
ARIA: progressbar
Do: Label the progress element. Leave value off when the duration is unknown.
Don't: Do not use meter for a running task.
