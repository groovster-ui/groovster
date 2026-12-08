import * as React from 'react';

export type DatePickerProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Native date input plus a calendar popover for events, disabled days, and keyboard month navigation. */
export const DatePicker = React.forwardRef<HTMLElement, DatePickerProps>(function DatePicker(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-date-picker", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-date-picker",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
DatePicker.displayName = "DatePicker";
