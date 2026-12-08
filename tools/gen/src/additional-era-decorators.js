import { popArtDecoratorCss } from './pop-art-decorators.js';
import { constructivistCss } from './constructivist-decorators.js';
import { nordicCss } from './era-expansion/nordic.js';
import { futuristCss } from './era-expansion/futurist.js';
import { folkloreCss } from './era-expansion/folklore.js';
import { victorianCss } from './era-expansion/victorian.js';
import { atomicDialectCss, decoDialectCss, groovyDialectCss, memphisDialectCss } from './era-expansion/dialect-extensions.js';

const generators = new Map([
  ['nordic', nordicCss],
  ['futurist', futuristCss],
  ['folklore', folkloreCss],
  ['mcm-atomic', atomicDialectCss],
  ['deco', decoDialectCss],
  ['groovy', groovyDialectCss],
  ['memphis', memphisDialectCss],
  ['constructivist', constructivistCss],
  ['victorian', victorianCss],
  ['pop-art', popArtDecoratorCss],
]);

/** Preserve the generator entry point while keeping each era's composition isolated. */
export function additionalEraCss(id) {
  return generators.get(id)?.(id) ?? '';
}
