import { band, family, palette, scope, svg, variant } from './shared.js';
import { costumeSel } from '../band.js';

const velocity = svg('<path fill="#263238" d="M0 0H320V160H0Z"/><path fill="#d6a74d" d="M0 126L320 5V23L0 145Z"/><path fill="#a62936" d="M0 98L320 18V58L0 153Z"/><path fill="#247b92" d="M40 160L320 65V95L130 160Z"/><path fill="#f4e7c9" d="M0 60L320 0V8L0 72ZM166 160L320 109V116L184 160Z"/><path fill="#e5d7bd" d="M0 87L237 31L175 57Z"/>');
const mechanical = svg('<path fill="#a62936" d="M0 130L320 17V54L0 160Z"/><path fill="#247b92" d="M0 70L320 0V12L0 89ZM62 160L320 72V88L102 160Z"/><path fill="#283338" d="M0 148L320 43V50L0 155Z"/><g transform="translate(172 83) rotate(-16)"><circle r="61" fill="#263238"/><circle r="48" fill="#f4e7c9"/><circle r="42" fill="#247b92"/><path fill="#263238" d="M-8-43H8L13-14L43-8V8L14 13L8 43H-8L-13 14L-43 8V-8L-14-13Z"/><circle r="13" fill="#a62936"/><circle r="5" fill="#f4e7c9"/><path d="M-32-31L-18-43M31 32L43 18" stroke="#f4e7c9" stroke-width="3"/></g><path d="M0 112L100 80M0 122L105 88M231 133L320 104M243 143L320 118" stroke="#263238" stroke-width="3"/>');
const aero = svg('<path fill="#247b92" d="M0 90H225Q281 90 320 40V73Q279 111 225 111H0Z"/><path fill="#a62936" d="M0 122H237Q292 122 320 93V108Q289 140 237 140H0Z"/><path fill="#d6a74d" d="M80 151H277L320 137V150L277 159H80Z"/>');

function futuristComposition(id) {
  const e = scope(id);
  const shadow = costumeSel(id, ' .ew-button:not([data-variant="ghost"])');
  return '  '+e+' .ew-hero__stage { width: 56%; clip-path: polygon(22% 0, 100% 0, 100% 100%, 0 100%); }\n'
    + '  @media (max-width:620px) { '+e+' .ew-hero__stage { width: 100%; clip-path: none; } }\n'
    + '  '+shadow+' { box-shadow: 4px 4px 0 var(--ew-color-fg-default); }\n';
}

export function futuristCss(id) {
  const e = scope(id);
  const mech=scope(id,'mechanical'), type=scope(id,'typographic'), air=scope(id,'aero');
  return family(id,velocity,{radius:'2px',rule:'4px',tracking:'-.015em',tableTracking:'.08em',small:'2px',checkbox:'0'})+'\n'
    + variant(mech,mechanical,'2px','4px','.09em')
    + '  '+mech+' .ew-hero__stage { clip-path: none; }\n'
    + variant(type,'none','0','2px','.12em')
    + palette(type,['#215d75','#fffaf0'],['#8ad6e8','#20262a'])
    + '  '+type+' .ew-hero:has(.ew-hero__stage) .ew-hero__content { max-width: 38rem; }\n'
    + '  '+type+' .ew-hero__stage { display: none; }\n'
    + '  '+type+' .ew-hero:has(.ew-hero__stage) { min-height: 0; padding-bottom: clamp(24px, 5vw, 64px); }\n'
    + '  '+type+' .ew-hero__title { text-transform: uppercase; letter-spacing: .04em; }\n'
    + variant(air,aero,'14px 3px 14px 3px','2px','.06em')
    + palette(air,['#155e70','#fffaf0'],['#90d9e5','#20262a'])
    + '  '+air+' { --ew-structure-control-radius: 8px 2px 8px 2px; }\n'
    + '  '+e+' .ew-table th { text-transform: uppercase; }\n'
    + '  '+e+' .ew-hero__title { text-transform: uppercase; line-height: .96; }\n'
    + '  '+e+' .ew-stat { border: 1px solid var(--ew-color-border-strong); border-inline-start: 5px solid var(--ew-color-action-bg); }\n'
    + '  '+e+' .ew-stat__label { font-weight: 700; text-transform: uppercase; letter-spacing: .07em; }\n'
    + '  '+band(id,'whisper',' .ew-stat')+' { border-inline-start-width: 1px; }\n'
    + futuristComposition(id);
}
