/** Lightweight, inert HTML-fragment scanner for component checks; never executes markup.
 * Tracks real tags, quoted/unquoted attributes and ancestry. This is not a full HTML5
 * tree builder or a replacement for browser/axe validation of malformed documents.
 */
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const RAW = new Set(['script', 'style', 'textarea', 'title']);
const OPTIONAL = new Set(['li', 'option', 'dt', 'dd', 'p', 'tr', 'td', 'th']);
export function scanMarkup(html) {
  const nodes = [];
  const stack = [];
  const tags = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/?[a-z][\w:-]*(?:\s+(?:"[^"]*"|'[^']*'|[^'">])*)?\s*\/?>/gi;
  for (let match; (match = tags.exec(html));) {
    const token = match[0];
    const tag = token.match(/^<(\/?)([a-z][\w:-]*)/i);
    if (!tag) continue;
    const name = tag[2].toLowerCase();
    if (tag[1]) {
      const i = stack.findLastIndex((node) => node.tag === name);
      if (i !== -1) stack.length = i;
      continue;
    }
    if (OPTIONAL.has(name) && stack.at(-1)?.tag === name) stack.pop();
    const attrs = Object.create(null);
    const tail = token.slice(tag[0].length, -1);
    const attrPattern = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    for (const part of tail.matchAll(attrPattern)) {
      const key = part[1].toLowerCase();
      if (!(key in attrs)) attrs[key] = part[2] ?? part[3] ?? part[4] ?? '';
    }
    const node = { tag: name, attrs, classes: new Set((attrs.class || '').split(/\s+/).filter(Boolean)), parent: stack.at(-1) || null, offset: match.index };
    nodes.push(node);
    if (RAW.has(name)) {
      const closing = new RegExp('</' + name + '\\s*>', 'ig');
      closing.lastIndex = tags.lastIndex;
      const end = closing.exec(html);
      tags.lastIndex = end ? closing.lastIndex : html.length;
    } else if (!VOID.has(name) && !token.endsWith('/>')) stack.push(node);
  }
  return nodes;
}

export function isWithin(node, root) {
  for (let current = node; current; current = current.parent) if (current === root) return true;
  return false;
}
