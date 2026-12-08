import { toPascal, jsString, variantFields, propTypeBlock, dataBindSource, elementType, intrinsic } from './spec-helpers.js';

export function emitLeaf(comp, native, { voidElement = false, host = false } = {}) {
  const name = toPascal(comp.id);
  const tag = native.tag;
  const refType = host ? 'HTMLElement' : elementType(tag);
  const propsBase = intrinsic(tag) && !host
    ? `Omit<React.ComponentPropsWithoutRef<'${tag}'>, 'size'>`
    : `Omit<React.HTMLAttributes<HTMLElement>, 'size'>`;
  const fixedAttrs = Object.entries(native.attrs)
    .filter(([key]) => key !== 'type')
    .map(([key, value]) => `${key}: ${jsString(value)}`)
    .join(', ');
  const rootClasses = [comp.className];
  if (tag === 'ew-toast-region') rootClasses.push('ew-toast-region');
  const destructure = [
    'className',
    ...variantFields(comp).map((field) => field.key),
    ...(comp.sizes ? ['size'] : []),
    voidElement ? 'children: _children' : 'children',
    ...(tag === 'button' ? ["type = 'button'"] : []),
    '...rest',
  ].join(', ');
  const childArg = voidElement ? '' : ',\n    children';
  return `import * as React from 'react';

export type ${name}Props = ${propsBase} & {
${propTypeBlock(comp, [])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<${refType}, ${name}Props>(function ${name}(
  { ${destructure} },
  ref
) {
${dataBindSource(comp)}
  const cls = [${rootClasses.map((item) => jsString(item)).join(', ')}, className].filter(Boolean).join(' ');
  return React.createElement(
    ${jsString(tag)},
    { ref, ...rest, className: cls, ${tag === 'button' ? 'type, ' : ''}${fixedAttrs ? `${fixedAttrs}, ` : ''}...dataProps }${childArg}
  );
});
${name}.displayName = ${jsString(name)};
`;
}
