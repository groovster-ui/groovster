const TAG_RE = /^[a-z][a-z0-9-]*$/;

const ELEMENT_TYPES = {
  a: 'HTMLAnchorElement',
  button: 'HTMLButtonElement',
  details: 'HTMLDetailsElement',
  dialog: 'HTMLDialogElement',
  div: 'HTMLDivElement',
  hr: 'HTMLHRElement',
  input: 'HTMLInputElement',
  label: 'HTMLLabelElement',
  nav: 'HTMLElement',
  article: 'HTMLElement',
  select: 'HTMLSelectElement',
  span: 'HTMLSpanElement',
  textarea: 'HTMLTextAreaElement',
};

export function toPascal(id) {
  return id
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

export function jsString(value) {
  return JSON.stringify(value);
}

/** Parse spec.nativeElement into a real tag plus literal attributes. */
export function parseNativeElement(raw) {
  const text = String(raw || 'div').trim();
  const later = text.match(/custom element later:\s*(ew-[\w-]+)/i);
  if (later) return { tag: later[1], attrs: {}, custom: true };
  const plus = text.match(/^(.*?)\s+\+\s+(ew-[\w-]+)\s*$/);
  if (plus) return { tag: plus[2], attrs: {}, custom: true };
  if (/^ew-[\w-]+$/.test(text)) return { tag: text, attrs: {}, custom: true };
  const choice = text.split('|')[0].trim();
  const match = choice.match(/^([a-zA-Z][\w-]*)(?:\[([a-zA-Z_:][\w:.-]*)=(?:"([^"]*)"|'([^']*)'|([^\]]+))\])?$/);
  if (!match) {
    throw new Error(`Cannot parse nativeElement ${jsString(raw)}`);
  }
  const tag = match[1].toLowerCase();
  const attrs = {};
  if (match[2]) attrs[match[2]] = match[3] ?? match[4] ?? match[5];
  if (!TAG_RE.test(tag)) {
    throw new Error(`Invalid HTML tag ${jsString(tag)} from nativeElement ${jsString(raw)}`);
  }
  return { tag, attrs, custom: tag.startsWith('ew-') };
}

export function partClass(comp, part) {
  const found = (comp.anatomy || []).find((item) => item.part === part);
  const match = found?.selector?.match(/\.((?:ew-[\w-]+))/);
  if (!match) return null;
  return match[1];
}

export function requiredPartClass(comp, part) {
  const value = partClass(comp, part);
  if (!value) throw new Error(`${comp.id} anatomy is missing a class for part "${part}"`);
  return value;
}

export function variantFields(comp) {
  return Object.entries(comp.variants || {}).map(([key, def]) => ({
    key,
    attr: def.attribute || `data-${key}`,
    values: def.values || [],
  }));
}

export function propTypeBlock(comp, extraLines) {
  const lines = [...extraLines];
  for (const field of variantFields(comp)) {
    lines.push(`  ${field.key}?: ${field.values.map((v) => jsString(v)).join(' | ')};`);
  }
  if (comp.sizes?.values) {
    lines.push(`  size?: ${comp.sizes.values.map((v) => jsString(v)).join(' | ')};`);
  }
  return lines.join('\n');
}

export function destructureNames(comp, extras) {
  return [
    'className',
    ...variantFields(comp).map((field) => field.key),
    ...(comp.sizes ? ['size'] : []),
    ...extras,
    '...rest',
  ].join(', ');
}

export function dataBindSource(comp, indent = '  ') {
  const lines = [`${indent}const dataProps: Record<string, string> = {};`];
  for (const field of variantFields(comp)) {
    lines.push(
      `${indent}if (${field.key} != null) dataProps[${jsString(field.attr)}] = ${field.key};`
    );
  }
  if (comp.sizes) {
    const attr = comp.sizes.attribute || 'data-size';
    lines.push(`${indent}if (size != null) dataProps[${jsString(attr)}] = size;`);
  }
  return lines.join('\n');
}

export function splitSource(indent = '  ') {
  return `${indent}const rootExtra: Record<string, unknown> = {};
${indent}const controlProps: Record<string, unknown> = {};
${indent}for (const [key, value] of Object.entries(rest)) {
${indent}  if (key.startsWith('data-') || key === 'style') rootExtra[key] = value;
${indent}  else controlProps[key] = value;
${indent}}`;
}

export function elementType(tag) {
  return ELEMENT_TYPES[tag] || 'HTMLElement';
}

export function intrinsic(tag) {
  return ELEMENT_TYPES[tag] ? `'${tag}'` : null;
}

export function patternOf(comp, native) {
  if (comp.id === 'checkbox' || comp.id === 'radio' || comp.id === 'switch') return 'choice';
  if (comp.id === 'text-field' || comp.id === 'textarea') return 'field';
  if (comp.id === 'select') return 'select';
  if (comp.id === 'slider') return 'slider';
  if (comp.id === 'dialog') return 'dialog';
  if (comp.id === 'alert') return 'alert';
  if (comp.id === 'breadcrumb') return 'breadcrumb';
  if (comp.id === 'icon-button') return 'icon-button';
  if (comp.id === 'avatar') return 'avatar';
  if (comp.id === 'ornament-divider') return 'void';
  if (native.custom || comp.behavior === 'web-component') return 'host';
  return 'leaf';
}
