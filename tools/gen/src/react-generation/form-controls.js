import { toPascal, jsString, partClass, requiredPartClass, propTypeBlock, destructureNames, dataBindSource, splitSource, elementType } from './spec-helpers.js';

function choiceVisual(comp) {
  if (comp.id === 'switch') {
    return `React.createElement('span', { className: ${jsString(requiredPartClass(comp, 'track'))}, 'aria-hidden': true }, React.createElement('span', { className: ${jsString(requiredPartClass(comp, 'thumb'))} }))`;
  }
  const part = comp.id === 'radio' ? 'disc' : 'box';
  return `React.createElement('span', { className: ${jsString(requiredPartClass(comp, part))}, 'aria-hidden': true })`;
}

export function emitChoice(comp, native) {
  const name = toPascal(comp.id);
  const controlType = 'HTMLInputElement';
  const inputType = native.attrs.type || 'checkbox';
  const isSwitch = comp.id === 'switch';
  const lines = [
    `import * as React from 'react';`,
    ``,
    `export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'input'>, 'size' | 'type'> & {`,
    propTypeBlock(comp, [`  label?: React.ReactNode;`]),
    `};`,
    ``,
    `/** ${comp.summary} */`,
    `export const ${name} = React.forwardRef<${controlType}, ${name}Props>(function ${name}(`,
    `  { ${destructureNames(comp, ['label', 'children', 'checked', 'defaultChecked', 'onChange'])} },`,
    `  ref`,
    `) {`,
    dataBindSource(comp),
    splitSource(),
  ];
  if (isSwitch) {
    lines.push(
      `  const inputRef = React.useRef<HTMLInputElement>(null);`,
      `  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);`,
      `  const [ariaOn, setAriaOn] = React.useState(checked !== undefined ? !!checked : !!defaultChecked);`,
      `  React.useLayoutEffect(() => {`,
      `    if (checked !== undefined) setAriaOn(!!checked);`,
      `  }, [checked]);`,
      `  React.useEffect(() => {`,
      `    const form = inputRef.current?.form;`,
      `    if (!form) return undefined;`,
      `    const onReset = () => {`,
      `      queueMicrotask(() => {`,
      `        if (inputRef.current) setAriaOn(inputRef.current.checked);`,
      `      });`,
      `    };`,
      `    form.addEventListener('reset', onReset);`,
      `    return () => form.removeEventListener('reset', onReset);`,
      `  }, []);`,
      `  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {`,
      `    setAriaOn(event.currentTarget.checked);`,
      `    onChange?.(event);`,
      `  };`
    );
  }
  const inputExtras = isSwitch
    ? `ref: inputRef, role: 'switch', 'aria-checked': ariaOn ? 'true' : 'false', onChange: handleChange, ...(checked !== undefined ? { checked } : {}), ...(checked === undefined && defaultChecked !== undefined ? { defaultChecked } : {})`
    : `ref, ...(checked !== undefined ? { checked } : {}), ...(defaultChecked !== undefined ? { defaultChecked } : {}), ...(onChange ? { onChange } : {})`;
  lines.push(
    `  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');`,
    `  return React.createElement(`,
    `    'label',`,
    `    { className: cls, ...dataProps, ...(rootExtra as React.LabelHTMLAttributes<HTMLLabelElement>) },`,
    `    React.createElement('input', {`,
    `      ...(controlProps as React.InputHTMLAttributes<HTMLInputElement>),`,
    `      ${inputExtras},`,
    `      className: ${jsString(requiredPartClass(comp, 'control'))},`,
    `      type: ${jsString(inputType)},`,
    `    }),`,
    `    ${choiceVisual(comp)},`,
    `    React.createElement('span', { className: ${jsString(requiredPartClass(comp, 'label'))} }, label ?? children)`,
    `  );`,
    `});`,
    `${name}.displayName = ${jsString(name)};`,
    ``
  );
  return lines.join('\n');
}

export function emitField(comp, native) {
  const name = toPascal(comp.id);
  const tag = native.tag === 'textarea' ? 'textarea' : 'input';
  const controlType = elementType(tag);
  const descriptionClass = partClass(comp, 'description');
  const errorClass = partClass(comp, 'error');
  const lines = [
    `import * as React from 'react';`,
    ``,
    `export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'${tag}'>, 'size'> & {`,
    propTypeBlock(comp, [
      `  label?: React.ReactNode;`,
      `  description?: React.ReactNode;`,
      `  error?: React.ReactNode;`,
    ]),
    `};`,
    ``,
    `/** ${comp.summary} */`,
    `export const ${name} = React.forwardRef<${controlType}, ${name}Props>(function ${name}(`,
    `  { ${destructureNames(comp, ['label', 'description', 'error', 'children', 'id', 'required'])} },`,
    `  ref`,
    `) {`,
    `  const autoId = React.useId();`,
    `  const controlId = id ?? autoId;`,
    `  const descriptionId = description ? \`\${controlId}-description\` : undefined;`,
    `  const errorId = error ? \`\${controlId}-error\` : undefined;`,
    `  const describedBy = [descriptionId, errorId, rest['aria-describedby']].filter(Boolean).join(' ') || undefined;`,
    dataBindSource(comp),
    splitSource(),
    `  const invalid = error != null && error !== false && error !== '';`,
    `  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');`,
    `  return React.createElement(`,
    `    'div',`,
    `    {`,
    `      className: cls,`,
    `      ...dataProps,`,
    `      ...(rootExtra as React.HTMLAttributes<HTMLDivElement>),`,
    `      ...(invalid ? { 'data-invalid': 'true' } : {}),`,
    `    },`,
    `    React.createElement('label', { className: ${jsString(requiredPartClass(comp, 'label'))}, htmlFor: controlId }, label ?? children),`,
    descriptionClass
      ? `    description ? React.createElement('div', { className: ${jsString(descriptionClass)}, id: descriptionId }, description) : null,`
      : `    null,`,
    `    React.createElement('${tag}', {`,
    `      ...(controlProps as React.${tag === 'textarea' ? 'TextareaHTMLAttributes<HTMLTextAreaElement>' : 'InputHTMLAttributes<HTMLInputElement>'}),`,
    `      ref,`,
    `      id: controlId,`,
    `      className: ${jsString(requiredPartClass(comp, 'control'))},`,
    `      required,`,
    `      'aria-invalid': invalid ? true : undefined,`,
    `      'aria-describedby': describedBy,`,
    tag === 'textarea' ? `      rows: (rest.rows as number | undefined) ?? 4,` : `      type: (rest.type as string | undefined) ?? 'text',`,
    `    }),`,
    errorClass
      ? `    error ? React.createElement('div', { className: ${jsString(errorClass)}, id: errorId }, error) : null`
      : `    null`,
    `  );`,
    `});`,
    `${name}.displayName = ${jsString(name)};`,
    ``,
  ];
  return lines.join('\n');
}

export function emitSelect(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'select'>, 'size'> & {
${propTypeBlock(comp, [`  label?: React.ReactNode;`])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLSelectElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['label', 'children', 'id'])} },
  ref
) {
  const autoId = React.useId();
  const controlId = id ?? autoId;
${dataBindSource(comp)}
${splitSource()}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  return React.createElement(
    'ew-select',
    { className: cls, ...dataProps, ...(rootExtra as React.HTMLAttributes<HTMLElement>) },
    React.createElement('label', { className: ${jsString(requiredPartClass(comp, 'label'))}, htmlFor: controlId }, label),
    React.createElement(
      'select',
      {
        ...(controlProps as React.SelectHTMLAttributes<HTMLSelectElement>),
        ref,
        id: controlId,
        className: ${jsString(requiredPartClass(comp, 'control'))},
      },
      children
    )
  );
});
${name}.displayName = ${jsString(name)};
`;
}

export function emitSlider(comp) {
  const name = toPascal(comp.id);
  return `import * as React from 'react';

export type ${name}Props = Omit<React.ComponentPropsWithoutRef<'input'>, 'size' | 'type'> & {
${propTypeBlock(comp, [`  label?: React.ReactNode;`])}
};

/** ${comp.summary} */
export const ${name} = React.forwardRef<HTMLInputElement, ${name}Props>(function ${name}(
  { ${destructureNames(comp, ['label', 'children: _children', 'id', 'value', 'defaultValue'])} },
  ref
) {
  const autoId = React.useId();
  const controlId = id ?? autoId;
${dataBindSource(comp)}
${splitSource()}
  const cls = [${jsString(comp.className)}, className].filter(Boolean).join(' ');
  const shown = value ?? defaultValue ?? '';
  return React.createElement(
    'ew-slider',
    { className: cls, ...dataProps, ...(rootExtra as React.HTMLAttributes<HTMLElement>) },
    label != null ? React.createElement('label', { className: ${jsString(requiredPartClass(comp, 'label'))}, htmlFor: controlId }, label) : null,
    React.createElement('input', {
      ...(controlProps as React.InputHTMLAttributes<HTMLInputElement>),
      ref,
      id: controlId,
      className: ${jsString(requiredPartClass(comp, 'control'))},
      type: 'range',
      ...(value !== undefined ? { value } : {}),
      ...(defaultValue !== undefined ? { defaultValue } : {}),
    }),
    React.createElement('output', { className: ${jsString(requiredPartClass(comp, 'value'))}, htmlFor: controlId }, shown)
  );
});
${name}.displayName = ${jsString(name)};
`;
}
