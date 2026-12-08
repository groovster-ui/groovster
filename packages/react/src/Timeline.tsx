import * as React from 'react';

export type TimelineProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Chronological list of events with a time and a title. */
export const Timeline = React.forwardRef<HTMLElement, TimelineProps>(function Timeline(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-timeline", className].filter(Boolean).join(' ');
  return React.createElement(
    "ol",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Timeline.displayName = "Timeline";
