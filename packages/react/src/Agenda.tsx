import * as React from 'react';

export type AgendaProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** One day's appointments, with a named empty state when the day is open. */
export const Agenda = React.forwardRef<HTMLElement, AgendaProps>(function Agenda(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-agenda", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-agenda",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Agenda.displayName = "Agenda";
