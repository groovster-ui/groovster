import * as React from 'react';

export type DateRangeProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Start and end native date inputs kept in sync with a range calendar. */
export const DateRange = React.forwardRef<HTMLElement, DateRangeProps>(function DateRange(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-date-range", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-date-range",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
DateRange.displayName = "DateRange";
