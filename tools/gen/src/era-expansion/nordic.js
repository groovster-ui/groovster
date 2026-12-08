import { family, palette, scope, svg, variant } from './shared.js';

const birch = svg('<path fill="#c1a67f" d="M30 160V95Q30 52 69 52T108 95V160Z"/><path fill="#506b5b" d="M107 160V51Q107 9 148 9T189 51V160Z"/><path fill="#d8c9a7" d="M188 160V109Q188 70 228 70T268 109V160Z"/><path stroke="#f3e7ce" stroke-width="2" d="M148 20V160M125 71L148 99L174 54M125 121L148 142L173 106"/>');
const bloom = svg('<g fill="#d85983"><path d="M105 190Q80 103 31 80Q39 134 90 160ZM182 180Q176 80 286 41Q260 106 209 130Z"/><path d="M162 168Q143 77 171 16L185 20Q165 92 178 168Z"/></g><g fill="#e8c829"><path d="M145 38L152 10L173 29L192 3L199 32L226 18L222 47L250 53L228 75L246 98L213 98L203 130L181 108L158 133L151 103L120 110L132 83L103 69L134 55L120 34Z"/><path d="M20 35L25 12L40 28L58 7L66 31L86 19L86 43L108 50L89 65L105 84L80 83L75 109L56 92L36 109L33 86L9 92L18 69L-4 56L20 47Z"/></g><g fill="#c94631"><path d="M148 62Q166 43 188 46Q215 48 218 71Q216 95 189 96Q159 99 148 79Z"/><path d="M25 46Q40 33 59 37Q83 40 82 59Q80 78 56 80Q31 79 25 64Z"/></g><g fill="#f2a1b5"><circle cx="165" cy="62" r="3"/><circle cx="180" cy="56" r="3"/><circle cx="198" cy="68" r="4"/><circle cx="175" cy="80" r="4"/><circle cx="196" cy="86" r="3"/><circle cx="44" cy="48" r="3"/><circle cx="62" cy="56" r="4"/><circle cx="47" cy="68" r="3"/></g>');
const nordicFolk = svg('<path d="M16 150Q70 32 160 70Q250 31 304 150" fill="none" stroke="#986b3f" stroke-width="3"/><g fill="#45623a"><path d="M58 101Q9 77 35 46Q74 56 58 101ZM80 80Q74 36 115 32Q132 60 80 80ZM240 80Q205 35 236 30Q270 46 240 80ZM263 103Q255 61 293 49Q314 82 263 103Z"/></g><path fill="#b85c42" d="M160 92C121 64 131 28 160 50C189 28 199 64 160 92Z"/><path fill="#c7a14b" d="M159 90L154 126L165 126Z"/>');

function nordicComposition(id) {
  const e = scope(id);
  return '  '+e+' .ew-hero { background: var(--ew-color-bg-page); }\n'
    + '  '+e+' .ew-hero__stage { width: min(48%, 460px); background-color: transparent; background-image: var(--ew-expansion-art); background-repeat: no-repeat; background-position: right center; background-size: contain; }\n'
    + '  @media (max-width:620px) { '+e+' .ew-hero__stage { width:100%; background-position:center; } }\n';
}

export function nordicCss(id) {
  const e = scope(id);
  const pop=scope(id,'botanical-pop'), min=scope(id,'minimal'), folk=scope(id,'folk');
  return family(id,birch,{radius:'22px 12px 22px 12px',rule:'3px',tracking:'-.025em',tableTracking:'.02em',small:'999px',checkbox:'5px'})+'\n'
    + variant(pop,bloom,'26px 10px 26px 10px','4px','0')
    + palette(pop,['#9f2650','#fffaf2'],['#f2a5be','#26342b'])
    + variant(min,'none','6px','1px','.02em')
    + palette(min,['#345949','#fffaf2'],['#c1d6c7','#20352d'])
    + '  '+min+' .ew-hero:has(.ew-hero__stage) .ew-hero__content { max-width: 38rem; }\n'
    + '  '+min+' .ew-hero__stage { display: none; }\n'
    + '  '+min+' .ew-hero:has(.ew-hero__stage) { min-height: 0; padding-bottom: clamp(24px, 5vw, 64px); }\n'
    + '  '+min+' .ew-ornament-divider[data-variant="ornament"] { height: 1px; }\n'
    + '  '+min+' .ew-hero { border-bottom-width: 1px; }\n'
    + variant(folk,nordicFolk,'10px','2px','.025em')
    + palette(folk,['#8c3f2b','#fff8ec'],['#edb28e','#342c23'])
    + '  '+folk+' { --ew-print-ink: #f2e3c7; }\n'
    + '  '+e+' .ew-hero__title { letter-spacing: -.055em; }\n'
    + '  '+e+' .ew-stat { border: 1px solid var(--ew-color-border-subtle); }\n'
    + '  '+e+' .ew-stat__label { font-weight: 700; letter-spacing: .035em; }\n'
    + '  '+pop+' .ew-button:not([data-variant]) { border-radius: 999px; }\n'
    + nordicComposition(id);
}
