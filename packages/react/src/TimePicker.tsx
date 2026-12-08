import * as React from 'react';

export type TimePickerProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Native time input with optional slots. Slot labels can be formatted with Intl. */
export const TimePicker = React.forwardRef<HTMLElement, TimePickerProps>(function TimePicker(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-time-picker", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-time-picker",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
TimePicker.displayName = "TimePicker";
