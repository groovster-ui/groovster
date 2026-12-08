import { muted, palette, scope, svg } from './shared.js';

const organic = svg('<path fill="#a9bb7a" d="M0 160V107L80 12L160 107V160ZM150 160V120L220 45L290 120V160Z"/><path fill="#3f6651" d="M20 124Q71 80 77 30Q91 80 132 124Q76 100 20 124ZM183 132Q225 94 230 60Q237 94 280 132Q230 115 183 132Z"/><path fill="#a96345" d="M75 87H83V160H75ZM227 105H234V160H227Z"/><path d="M0 159Q80 128 160 155T320 145" stroke="#795747" fill="none" stroke-width="4"/>');
const riviera = svg('<path fill="#326a95" d="M0 0H320V160H0Z"/><path fill="#285545" d="M0 91Q70 10 156 62Q238 8 320 63V160H0Z"/><path fill="#e5b54d" d="M84 44H162V115H84Z"/><path fill="#c67954" d="M162 59H222V115H162Z"/><g fill="#385969"><path d="M95 61h10v16H95zM119 61h10v16h-10zM143 61h10v16h-10zM95 88h10v17H95zM119 88h10v17h-10zM143 88h10v17h-10zM175 76h12v22h-12zM201 76h12v22h-12z"/></g><path fill="#226c9a" d="M0 121H320V160H0Z"/><path fill="#fff3d3" d="M254 56L254 139L309 139Z"/><path fill="#b63e32" d="M239 141H316L303 151H255Z"/>');
const liquid = svg('<path fill="#d1456d" d="M0 23C75 -16 61 122 146 65S249 -2 320 22V160H0Z"/><path fill="#f29d38" d="M0 42C80 5 64 142 153 85S252 17 320 42V160H0Z"/><path fill="#e2c44b" d="M0 61C80 24 68 161 160 105S258 36 320 62V160H0Z"/><path fill="#248679" d="M0 81C84 45 71 180 166 126S260 58 320 82V160H0Z"/><path fill="#44345e" d="M0 103C88 66 75 201 173 146S267 79 320 103V160H0Z"/>');
const newWave = svg('<path fill="#ca3c68" d="M0 100L105 18L144 18L39 100Z"/><path fill="#264c86" d="M138 65H320V79H138Z"/><path fill="#d5a837" d="M182 91H320V126H182Z"/><path d="M11 145L111 61M29 159L130 75" stroke="#22272b" stroke-width="3"/>');

export function atomicDialectCss(id) {
  const s=scope(id,'organic');
  return '  '+s+' { --ew-structure-surface-radius: 26px; --ew-structure-button-shadow: none; --ew-structure-card-shadow: none; --ew-structure-field-radius: 14px; }\n'
    + palette(s,['#41664e','#fff9ec'],['#b9d39c','#203529'])
    + '  '+s+' .ew-hero__stage { background: '+organic+' right bottom / 62% auto no-repeat; }\n'
    + '  '+s+' .ew-hero__stage:empty::before, '+s+' .ew-hero__stage:empty::after, '+s+' .ew-card::before { display: none; }\n'
    + '  '+s+' :is(.ew-card,.ew-media-card,.ew-stat) { border-radius: 26px 12px 26px 12px; }\n'
    + '  '+s+' :is(.ew-badge,.ew-chip) { border-radius: 999px; }\n'
    + '  '+muted(id,'organic',' .ew-hero__stage')+' { background: none; }\n';
}

export function decoDialectCss(id) {
  const s=scope(id,'riviera');
  return palette(s,['#245c85','#fff5df'],['#f2ca73','#223a4b'])
    + '  '+s+' .ew-hero__backdrop { background: '+riviera+' right center / min(58%, 560px) auto no-repeat; }\n'
    + '  '+s+' .ew-hero__fan { display: none; }\n'
    + '  '+s+' :is(.ew-card,.ew-dialog,.ew-media-card) { border-radius: 4px; }\n'
    + '  '+s+' .ew-card__header { border-block-end: 3px double var(--ew-color-border-strong); }\n'
    + '  '+s+' .ew-table th { letter-spacing: .08em; }\n'
    + '  '+muted(id,'riviera',' .ew-hero__backdrop')+' { background: none; }\n';
}

export function groovyDialectCss(id) {
  const s=scope(id,'liquid');
  return palette(s,['#83345c','#fff2dc'],['#f3a878','#342039'])
    + '  '+s+' :is(.ew-hero__stage,.ew-hero__backdrop) { background: '+liquid+' center bottom / 100% auto no-repeat; }\n'
    + '  '+s+' .ew-card::before { background-image: '+liquid+'; background-size: cover; }\n'
    + '  '+s+' :is(.ew-card,.ew-stat) { border-radius: 30px 14px 30px 14px; }\n'
    + '  '+s+' :is(.ew-chip,.ew-badge) { border-radius: 18px 5px; }\n'
    + '  '+muted(id,'liquid',' .ew-hero__stage')+', '+muted(id,'liquid',' .ew-hero__backdrop')+' { background: none; }\n'
    + '  '+muted(id,'liquid',' .ew-card::before')+' { background-image: none; }\n';
}

export function memphisDialectCss(id) {
  const s=scope(id,'new-wave');
  return palette(s,['#a92d61','#fff7ef'],['#f5a5c4','#282230'])
    + '  '+s+' :is(.ew-card,.ew-stat,.ew-media-card) { border-radius: 0; box-shadow: none; }\n'
    + '  '+s+' .ew-card__header { border-inline-start: 5px solid var(--ew-color-action-bg); padding-inline-start: 1rem; }\n'
    + '  '+s+' :is(.ew-hero,.ew-hero__stage)::before, '+s+' :is(.ew-hero,.ew-hero__stage)::after { display: none; }\n'
    + '  '+s+' .ew-hero__stage { background: '+newWave+' right bottom / min(45%, 360px) auto no-repeat; }\n'
    + '  '+s+' :is(.ew-chip,.ew-badge) { background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default); box-shadow: none; }\n'
    + '  '+s+' .ew-table { box-shadow: none; }\n'
    + '  '+muted(id,'new-wave',' .ew-hero__stage')+' { background: none; }\n';
}
