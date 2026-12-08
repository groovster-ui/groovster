import * as React from 'react';

export type NumberFieldProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Native number input with decrease and increase buttons. */
export const NumberField = React.forwardRef<HTMLElement, NumberFieldProps>(function NumberField(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-number-field", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-number-field",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
NumberField.displayName = "NumberField";
