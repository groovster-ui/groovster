import * as React from 'react';

export type TreeProps = Omit<React.HTMLAttributes<HTMLElement>, 'size'> & {
  variant?: "default";
  size?: "sm" | "md";
};

/** Single-select tree for hierarchical navigation. ew-tree adds arrow keys. */
export const Tree = React.forwardRef<HTMLElement, TreeProps>(function Tree(
  { className, variant, size, children, ...rest },
  ref
) {
  const dataProps: Record<string, string> = {};
  if (variant != null) dataProps["data-variant"] = variant;
  if (size != null) dataProps["data-size"] = size;
  const cls = ["ew-tree", className].filter(Boolean).join(' ');
  return React.createElement(
    "ew-tree",
    { ref, ...rest, className: cls, ...dataProps },
    children
  );
});
Tree.displayName = "Tree";
