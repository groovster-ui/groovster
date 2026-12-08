import * as React from 'react';

export type WeekScheduleProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Seven-day schedule with event buttons, an empty day label, and previous or next week. */
export const WeekSchedule = React.forwardRef<HTMLElement, WeekScheduleProps>(function WeekSchedule(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-week", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-week",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
WeekSchedule.displayName = "WeekSchedule";
