import { densityCss, listCss, navCss, toolbarCss, pageCss, splitCss, accordionCss, treeCss, stepperCss, sheetCss } from './app-component-rules/layout-and-navigation.js';
import { badgeCss, chipCss, tableCss, meterCss, statCss, mediaCss, shelfCss, codeCss, emptyCss, skeletonCss, timelineCss, progressCss, typingCss, chartCss } from './app-component-rules/data-and-display.js';
import { searchCss, segmentedCss, filterCss, comboboxCss, numberCss, fileDropCss } from './app-component-rules/search-and-input.js';
import { productCss, priceCss, ratingCss, countdownCss } from './app-component-rules/commerce.js';

/** Dense-app component CSS dispatch and component-specific rules. */
export { densityDecoratorCss } from './density-decorators.js';

const generators = new Map([
  ['density', densityCss],
  ['list', listCss],
  ['nav-rail', navCss],
  ['badge', badgeCss],
  ['chip', chipCss],
  ['toolbar', toolbarCss],
  ['search', searchCss],
  ['pagination', pageCss],
  ['table', tableCss],
  ['meter', meterCss],
  ['stat', statCss],
  ['media-card', mediaCss],
  ['shelf', shelfCss],
  ['code', codeCss],
  ['empty-state', emptyCss],
  ['skeleton', skeletonCss],
  ['segmented', segmentedCss],
  ['typing-indicator', typingCss],
  ['split', splitCss],
  ['sheet', sheetCss],
  ['product-card', productCss],
  ['price', priceCss],
  ['rating', ratingCss],
  ['countdown', countdownCss],
  ['filter-group', filterCss],
  ['chart', chartCss],
  ['accordion', accordionCss],
  ['tree', treeCss],
  ['combobox', comboboxCss],
  ['number-field', numberCss],
  ['stepper', stepperCss],
  ['file-drop', fileDropCss],
  ['timeline', timelineCss],
  ['progress', progressCss],
]);

export function isAppComponent(id) {
  return generators.has(id);
}

export function appComponentCss(id, cls) {
  return generators.get(id)?.(cls) ?? '';
}
