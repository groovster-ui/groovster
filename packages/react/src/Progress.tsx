import * as React from 'react';

export type ProgressProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'size'> & {
  variant?: "determinate" | "indeterminate";
  size?: "sm" | "md";
};

/** Task progress using the native progress element, including indeterminate. */
export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-progress", className].filter(Boolean).join(' ');
  return React.createElement(
    "div",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Progress.displayName = "Progress";
