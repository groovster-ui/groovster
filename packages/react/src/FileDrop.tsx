import * as React from 'react';

export type FileDropProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Native file input with a drop target. ew-file-drop lists chosen names. */
export const FileDrop = React.forwardRef<HTMLElement, FileDropProps>(function FileDrop(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-file-drop", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-file-drop",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
FileDrop.displayName = "FileDrop";
