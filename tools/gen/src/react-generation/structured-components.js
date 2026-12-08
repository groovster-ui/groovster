import { toPascal, jsString, requiredPartClass, propTypeBlock, destructureNames, dataBindSource } from './spec-helpers.js';

export function emitDialog(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'dialog'>, 'size' | 'title'> & {
${propTypeBlock(comp, [`  title?: React.ReactNode;`, `  footer?: React.ReactNode;`])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLDialogElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['title', 'footer', 'children'])} },
  ref
) {
  const titleId = React.useId();
${dataBindSource(comp)}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  return React.createElement(
    'dialog',
    {
      ref,
      className: cls,
      ...dataProps,
      ...(title != null ? { 'aria-labelledby': titleId } : {}),
      ...rest,
    },
    title != null
      ? React.createElement('header', { className: ${jsString(requiredPartClass(comp, 'header'))} }, React.createElement('h2', { id: titleId }, title))
      : null,
    React.createElement('div', { className: ${jsString(requiredPartClass(comp, 'body'))} }, children),
    footer != null ? React.createElement('footer', { className: ${jsString(requiredPartClass(comp, 'footer'))} }, footer) : null
  );
});
${name}.displayName = ${jsString(name)};
`;
}

export function emitAlert(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'div'>, 'size' | 'title'> & {
${propTypeBlock(comp, [`  title?: React.ReactNode;`])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLDivElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['title', 'children', 'role'])} },
  ref
) {
${dataBindSource(comp)}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  return React.createElement(
    'div',
    { ref, className: cls, role: role ?? 'status', ...dataProps, ...rest },
    title != null ? React.createElement('strong', { className: ${jsString(requiredPartClass(comp, 'title'))} }, title) : null,
    React.createElement('p', { className: ${jsString(requiredPartClass(comp, 'body'))} }, children)
  );
});
${name}.displayName = ${jsString(name)};
`;
}

export function emitBreadcrumb(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'nav'>, 'size'> & {
${propTypeBlock(comp, [])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['children'])} },
  ref
) {
${dataBindSource(comp)}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  return React.createElement(
    'nav',
    { ref, className: cls, ...dataProps, ...rest, 'aria-label': rest['aria-label'] ?? 'Breadcrumb' },
    React.createElement('ol', { className: ${jsString(requiredPartClass(comp, 'list'))} }, children)
  );
});
${name}.displayName = ${jsString(name)};
`;
}

export function emitIconButton(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'button'>, 'size'> & {
${propTypeBlock(comp, [])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLButtonElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['children', 'type'])} },
  ref
) {
${dataBindSource(comp)}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  const label = typeof rest['aria-label'] === 'string' ? rest['aria-label'] : undefined;
  return React.createElement(
    'button',
    { ref, type: type ?? 'button', className: cls, ...dataProps, ...rest },
    React.createElement('span', {
      className: ${jsString(requiredPartClass(comp, 'icon'))},
      ...(label ? { 'aria-hidden': true } : {}),
    }, children)
  );
});
${name}.displayName = ${jsString(name)};
`;
}

export function emitAvatar(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'span'>, 'size'> & {
${propTypeBlock(comp, [`  fallback?: React.ReactNode;`, `  presence?: "online" | "away" | "busy" | "offline";`])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLSpanElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['fallback', 'presence', 'children'])} },
  ref
) {
${dataBindSource(comp)}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  return React.createElement(
    'span',
    { ref, className: cls, ...dataProps, ...rest },
    fallback != null ? React.createElement('span', { className: ${jsString(requiredPartClass(comp, 'fallback'))} }, fallback) : null,
    presence != null ? React.createElement('span', { className: 'ew-avatar__presence', 'data-presence': presence }) : null,
    children
  );
});
${name}.displayName = ${jsString(name)};
`;
}
