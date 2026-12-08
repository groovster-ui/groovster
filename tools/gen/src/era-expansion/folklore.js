import { band, family, palette, scope, svg, variant } from './shared.js';
import { costumeSel } from '../band.js';

const storybook = svg('<path fill="#e6c78f" d="M0 0H320V160H0Z"/><path fill="#849260" d="M0 109Q72 50 150 109T320 89V160H0Z"/><path fill="#51654e" d="M0 129Q80 93 170 133T320 114V160H0Z"/><path fill="#a35a40" d="M103 83L146 45L193 83Z"/><path fill="#f6e8c7" d="M112 83H184V133H112Z"/><path fill="#775940" d="M141 103H155V133H141Z"/><path fill="#57716d" d="M121 91H134V104H121ZM162 91H175V104H162Z"/><circle fill="#b67a42" cx="245" cy="37" r="19"/><path stroke="#d9c49c" stroke-width="2" fill="none" d="M0 145Q64 117 118 151T320 138"/>');
const woodland = svg('<circle cx="195" cy="43" r="27" fill="#f0d5a1"/><path fill="#40515a" d="M0 116L38 60L60 105L104 36L138 102L167 64L202 111L249 43L282 97L320 68V160H0Z"/><path fill="#718149" d="M0 160Q59 104 134 135Q188 151 244 121Q291 111 320 131V160Z"/><path d="M24 160L28 25M28 86L2 56M28 67L78 26M289 160L281 3M281 67L319 33M281 94L238 54" stroke="#a46542" stroke-width="8" fill="none"/><g fill="#c38a42"><path d="M30 45Q9 17 12 3Q34 9 30 45ZM45 57Q52 22 78 25Q75 50 45 57ZM270 60Q239 45 247 27Q270 32 270 60ZM284 34Q303 4 320 12Q312 37 284 34Z"/></g><g fill="#f0d5a1"><circle cx="98" cy="14" r="2"/><circle cx="135" cy="35" r="2"/><circle cx="229" cy="15" r="2"/><path d="M153 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g><path d="M82 160Q83 123 63 108M80 144L102 126M111 160Q109 143 128 127M242 160Q249 138 233 121M245 146L269 131" fill="none" stroke="#c7ad63" stroke-width="2"/>');
const cottage = svg('<path fill="#a05b3c" d="M44 160Q51 69 100 47Q73 118 62 160ZM180 160Q157 91 208 67Q197 112 197 160Z"/><g fill="#687947"><path d="M80 115Q30 106 41 68Q75 65 80 115ZM86 94Q108 50 134 67Q133 95 86 94ZM187 119Q144 106 148 79Q177 74 187 119ZM196 101Q224 67 255 86Q246 111 196 101Z"/></g><path fill="#c57b55" d="M109 54Q91 24 111 19Q130 14 137 39Q159 24 173 44Q183 64 155 73Q155 98 132 95Q112 91 109 54Z"/><path fill="#d6b35c" d="M130 53Q143 43 151 56Q154 68 140 72Q127 70 130 53Z"/>');
const folkFrame = svg('<path d="M10 130Q75 35 160 84Q245 35 310 130M10 147Q75 52 160 101Q245 52 310 147" stroke="#b4884f" stroke-width="2" fill="none"/><g fill="#657642"><path d="M55 86Q18 68 34 44Q68 48 55 86ZM102 68Q74 28 113 25Q143 43 102 68ZM218 68Q177 43 207 25Q246 28 218 68ZM265 86Q252 48 286 44Q302 68 265 86Z"/></g><path fill="#a45235" d="M160 80Q121 49 160 26Q199 49 160 80Z"/>');

function folkloreComposition(id) {
  const e = scope(id);
  const plate = costumeSel(id, ' .ew-hero__stage');
  return '  '+e+' .ew-hero { display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; min-height: 0; padding: 0; }\n'
    + '  '+e+' .ew-hero__stage { position: relative; inset: auto; width: 100%; height: 0; }\n'
    + '  '+e+' .ew-hero__content, '+e+' .ew-hero:has(.ew-hero__stage) .ew-hero__content { max-width: 40rem; padding: clamp(20px, 3vw, 36px); }\n'
    + '  '+plate+' { height: clamp(148px,18vw,220px); background-color: var(--ew-print-ink); background-position: center; background-size: auto 100%; }\n'
    + '  @media (max-width: 620px) { '+e+' .ew-hero:has(.ew-hero__stage) { padding-bottom: 0; } }\n';
}

export function folkloreCss(id) {
  const e = scope(id);
  const woods=scope(id,'woodland'), cot=scope(id,'cottage'), trad=scope(id,'traditional');
  return family(id,storybook,{radius:'20px 14px 24px 15px',rule:'2px',tracking:'-.02em',tableTracking:'.01em',small:'12px 5px',checkbox:'4px'})+'\n'
    + variant(woods,woodland,'20px 14px 24px 15px','2px','0')
    + '  '+woods+' { --ew-print-ink: #40515a; }\n'
    + variant(cot,cottage,'10px 22px 10px 22px','2px','.01em')
    + palette(cot,['#8b432d','#fff9ed'],['#f0b18d','#302a25'])
    + variant(trad,folkFrame,'6px','3px','.035em')
    + palette(trad,['#4d6034','#fff9ed'],['#cddba2','#273323'])
    + '  '+trad+' :is(.ew-card,.ew-dialog) { border-style: double; border-width: 3px; }\n'
    + '  '+cot+', '+trad+' { --ew-print-ink: #f0e1c1; }\n'
    + '  '+e+' .ew-hero__title { font-weight: 400; letter-spacing: -.035em; line-height: 1.04; }\n'
    + '  '+e+' .ew-stat { border: 1px solid var(--ew-color-border-subtle); }\n'
    + '  '+e+' .ew-stat__label { font-style: italic; }\n'
    + '  '+e+' .ew-card__header { border-block-end: 3px double var(--ew-color-border-subtle); }\n'
    + '  '+band(id,'whisper',' .ew-card__header')+' { border-block-end: 1px solid var(--ew-color-border-subtle); }\n'
    + folkloreComposition(id);
}
