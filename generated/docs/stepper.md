# Stepper

> Generated from `spec/components/stepper.json`. Do not hand-edit.

Ordered steps for a workflow. The current step uses aria-current.

## Canonical HTML

```html
<ol class="ew-stepper" aria-label="Invite"><li class="ew-stepper__step" data-state="complete">Account</li><li class="ew-stepper__step" aria-current="step">Role</li><li class="ew-stepper__step">Review</li></ol>
```

## Imports

- `@groovster/css/stepper.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): default (default: default)

## ARIA

- Role: list
- Mark the current step with aria-current=step. Completed steps use data-state=complete.

## Do

- Pair the list with the visible step panel in the same workflow.

## Don't

- Do not use the stepper for numeric increment. Use the number field.
