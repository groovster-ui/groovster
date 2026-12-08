## Stepper (`ew-stepper`)

Ordered steps for a workflow. The current step uses aria-current.

HTML:
```html
<ol class="ew-stepper" aria-label="Invite"><li class="ew-stepper__step" data-state="complete">Account</li><li class="ew-stepper__step" aria-current="step">Role</li><li class="ew-stepper__step">Review</li></ol>
```

CSS: @groovster/css/stepper.css + @groovster/css/eras/<era>.css
Variants: variant=default(default:default)
Sizes: sm|md (default md)
ARIA: list
Do: Pair the list with the visible step panel in the same workflow.
Don't: Do not use the stepper for numeric increment. Use the number field.
