/** Shared browser assertions for the Pop Art reference pages. */
export async function inspectPopArtPage() {
  await document.fonts.ready;
  const errors = [];
  const root = document.querySelector('[data-era="pop-art"]');
  const width = document.documentElement.clientWidth;
  const visible = (el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  if (!document.fonts.check('24px "Lilita One"')) errors.push('Display font did not load');
  if (!document.fonts.check('16px "Source Sans 3"')) errors.push('Body font did not load');
  if (document.documentElement.scrollWidth > width + 1) errors.push('Page overflow');
  const min = root.dataset.density === 'compact' ? 32 : 40;
  for (const el of document.querySelectorAll('h1,h2,h3,.ew-button,.ew-icon-button,.ew-select__control,.ew-text-field__control,.ew-textarea__control,.ew-switch,.ew-checkbox,.ew-radio,[role="tab"]')) {
    if (!visible(el) || el.closest('.review-scroll,[popover],dialog:not([open])')) continue;
    const box = el.getBoundingClientRect();
    if (box.left < -1 || box.right > width + 1) errors.push(`Clipped ${el.className || el.tagName}`);
    if (el.matches('.ew-button,.ew-icon-button,.ew-select__control,.ew-text-field__control,.ew-switch,.ew-checkbox,.ew-radio,[role="tab"]') && box.height < min) {
      errors.push(`Short target ${el.className || el.tagName}: ${box.height}`);
    }
  }
  const card = document.querySelector('.ew-card, .ew-product-card');
  const button = document.querySelector('.ew-button');
  const rootStyle = getComputedStyle(root);
  if (!card) errors.push('Missing card');
  else if (!getComputedStyle(card).borderRadius.startsWith('0')) errors.push(`Card radius ${getComputedStyle(card).borderRadius}`);
  if (!button) errors.push('Missing button');
  else if (!getComputedStyle(button).borderRadius.startsWith('0')) errors.push('Button radius');
  const dots = rootStyle.backgroundImage.includes('radial-gradient');
  if (root.dataset.fidelityBand === 'costume' && root.dataset.density !== 'compact' && !dots) errors.push('Costume missing halftone');
  if (root.dataset.fidelityBand === 'whisper' && dots) errors.push('Whisper still has halftone');
  return {
    width,
    mode: root.dataset.mode,
    band: root.dataset.fidelityBand,
    density: root.dataset.density,
    errors,
    components: [...document.querySelectorAll('[data-component]')].map((el) => el.dataset.component),
  };
}
