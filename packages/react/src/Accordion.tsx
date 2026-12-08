import * as React from 'react';

export type AccordionProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'size'> & {
  variant?: "multiple" | "single";
  size?: "sm" | "md";
};

/** Stacked disclosures built from native details and summary. */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-accordion", className].filter(Boolean).join(' ');
  return React.createElement(
    "div",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Accordion.displayName = "Accordion";
