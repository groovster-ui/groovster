# Progress

> Generated from `spec/components/progress.json`. Do not hand-edit.

Task progress using the native progress element, including indeterminate.

## Canonical HTML

```html
<div class="ew-progress"><label class="ew-progress__label" for="job">Import</label><progress id="job" class="ew-progress__bar" max="100" value="40">40%</progress></div>
```

## Imports

- `@groovster/css/progress.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): determinate | indeterminate (default: determinate)

## ARIA

- Role: progressbar
- Use progress for a task. Use meter for a known quantity such as storage.

## Do

- Label the progress element. Leave value off when the duration is unknown.

## Don't

- Do not use meter for a running task.
