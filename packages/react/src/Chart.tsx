import * as React from 'react';

export type ChartProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "line" | "area" | "bar" | "bar-horizontal" | "sparkline" | "donut" | "gauge";
  size?: "sm" | "md";
};

/** Static SVG chart for a line, area, bars, sparkline, donut, or gauge. Series and threshold bands share one scale. The summary states the values. */
export const Chart = React.forwardRef<HTMLElement, ChartProps>(function Chart(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-chart", className].filter(Boolean).join(' ');
  return React.createElement(
    "figure",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Chart.displayName = "Chart";
