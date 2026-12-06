import * as React from 'react';

export type StepperProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Ordered steps for a workflow. The current step uses aria-current. */
export const Stepper = React.forwardRef<HTMLElement, StepperProps>(function Stepper(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-stepper", className].filter(Boolean).join(' ');
  return React.createElement(
    "ol",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Stepper.displayName = "Stepper";
