import * as React from 'react';

export type CalendarProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  selection?: "single" | "range";
  size?: "sm" | "md";
};

/** Month grid with today, selection, disabled and unavailable days, event counts, and month or year navigation. */
export const Calendar = React.forwardRef<HTMLElement, CalendarProps>(function Calendar(
  { className, selection, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (selection != null) dataProps["data-selection"] = selection;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-calendar", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-calendar",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Calendar.displayName = "Calendar";
