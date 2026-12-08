import { buttonCss, textFieldCss, switchCss, checkboxCss, radioCss, textareaCss, selectCss, sliderCss } from './component-rules/forms.js';
import { cardCss, dialogCss, menuCss, popoverCss, tooltipCss, toastCss, alertCss } from './component-rules/surfaces-and-overlays.js';
import { tabsCss, iconButtonCss, linkCss, avatarCss, breadcrumbCss, ornamentDividerCss } from './component-rules/navigation-and-display.js';

import { scheduleBody } from './schedule-css.js';
import { appComponentCss, densityDecoratorCss, isAppComponent } from './app-components.js';

const HEADER = '/* GENERATED FILE — do not edit. Source: spec/. Run: pnpm gen */\n';

function reducedMotionBlock(cls) {
  return `  @media (prefers-reduced-motion: reduce) {
    .${cls}, .${cls} *, .${cls} *::before, .${cls} *::after {
      transition: none !important;
      animation: none !important;
    }
  }`;
}

export function genComponentCss(comp) {
  const cls = comp.className;
  const lines = [
    HEADER,
    `@layer components {`,
    `  .${cls} {`,
    `    /* anatomy: ${comp.anatomy.map((a) => a.part).join(', ')} */`,
    `  }`,
  ];

  const body = {
    button: buttonCss,
    'text-field': textFieldCss,
    card: cardCss,
    dialog: dialogCss,
    tabs: tabsCss,
    switch: switchCss,
    checkbox: checkboxCss,
    radio: radioCss,
    textarea: textareaCss,
    select: selectCss,
    slider: sliderCss,
    menu: menuCss,
    popover: popoverCss,
    tooltip: tooltipCss,
    toast: toastCss,
    alert: alertCss,
    'icon-button': iconButtonCss,
    link: linkCss,
    avatar: avatarCss,
    breadcrumb: breadcrumbCss,
    'ornament-divider': ornamentDividerCss,
  }[comp.id];

  if (body) lines.push(body(cls));
  else if (isAppComponent(comp.id)) lines.push(appComponentCss(comp.id, cls));
  else {
    const scheduled = scheduleBody(comp.id, cls);
    if (!scheduled) throw new Error(`Missing CSS generator for component ${comp.id}`);
    lines.push(scheduled);
  }

  lines.push(reducedMotionBlock(cls));

  lines.push(`}`);
  if (comp.id === 'density') lines.push(densityDecoratorCss());
  return lines.join('\n') + '\n';
}
