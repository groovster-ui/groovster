import * as React from 'react';

export type ComboboxProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Text input that filters a listbox. Select remains the closed native list. */
export const Combobox = React.forwardRef<HTMLElement, ComboboxProps>(function Combobox(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-combobox", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-combobox",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Combobox.displayName = "Combobox";
