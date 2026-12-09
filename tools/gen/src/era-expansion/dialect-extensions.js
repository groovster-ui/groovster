import { muted, palette, scope, svg } from './shared.js';

const organic = svg('<path fill="#d9c8a7" d="M0 0H320V160H0Z"/><path fill="#50664a" d="M0 160V91C56 102 68 12 130 21S147 111 220 116Q261 119 320 66V160Z"/><path fill="#ac7552" d="M95 160C72 122 105 79 155 81S213 110 198 160Z"/><ellipse fill="#efe1b7" cx="239" cy="53" rx="45" ry="38"/><path fill="none" stroke="#efe1b7" stroke-width="2" d="M0 129C57 135 71 57 122 49S181 122 231 137"/>');
const mcm = svg('<path fill="#e9d7b5" d="M0 0H320V160H0Z"/><path fill="#926044" d="M190 0H320V128H190Z"/><path fill="#594338" d="M0 128H320V160H0Z"/><path fill="#e5c36e" d="M32 29H102V80H32ZM238 78L256 39H286L303 78Z"/><path fill="#6e7961" d="M38 35H96V74H38Z"/><path fill="#354e4b" d="M122 51Q117 36 131 36H171Q183 36 187 52L199 90H221Q230 90 224 101H147Z"/><path stroke="#634734" stroke-width="4" stroke-linecap="round" d="M153 101L145 134M214 101L223 134M271 78V132M252 132H290"/>');
const riviera = svg('<path fill="#326a95" d="M0 0H320V160H0Z"/><path fill="#285545" d="M0 91Q70 10 156 62Q238 8 320 63V160H0Z"/><path fill="#e5b54d" d="M84 44H162V115H84Z"/><path fill="#c67954" d="M162 59H222V115H162Z"/><g fill="#385969"><path d="M95 61h10v16H95zM119 61h10v16h-10zM143 61h10v16h-10zM95 88h10v17H95zM119 88h10v17h-10zM143 88h10v17h-10zM175 76h12v22h-12zM201 76h12v22h-12z"/></g><path fill="#226c9a" d="M0 121H320V160H0Z"/><path fill="#fff3d3" d="M254 56L254 139L309 139Z"/><path fill="#b63e32" d="M239 141H316L303 151H255Z"/>');
const liquid = svg('<path fill="#d1456d" d="M0 23C75 -16 61 122 146 65S249 -2 320 22V160H0Z"/><path fill="#f29d38" d="M0 42C80 5 64 142 153 85S252 17 320 42V160H0Z"/><path fill="#e2c44b" d="M0 61C80 24 68 161 160 105S258 36 320 62V160H0Z"/><path fill="#248679" d="M0 81C84 45 71 180 166 126S260 58 320 82V160H0Z"/><path fill="#44345e" d="M0 103C88 66 75 201 173 146S267 79 320 103V160H0Z"/>');
const newWave = svg('<path fill="#ca3c68" d="M0 100L105 18L144 18L39 100Z"/><path fill="#264c86" d="M138 65H320V79H138Z"/><path fill="#d5a837" d="M182 91H320V126H182Z"/><path d="M11 145L111 61M29 159L130 75" stroke="#22272b" stroke-width="3"/>');

export function atomicDialectCss(id) {
  const s=scope(id,'organic'), mid=scope(id,'mcm');
  const d=scope(id)+':is([data-dialect="organic"],[data-dialect="mcm"])';
  const rules='  '+d+' :is(.ew-hero__twotone,.ew-hero__starbursts,.ew-hero__arch,.ew-hero__stage .ew-orbit), '+d+' .ew-hero__stage::before, '+d+' .ew-hero__stage::after { display: none; }\n'
    + '  '+d+' { background-image: none; }\n'
    + '  '+d+' .ew-hero__title { text-transform: none; letter-spacing: -.035em; max-width: 16ch; }\n'
    + '  '+d+' .ew-script { font: 600 .85rem var(--ew-font-body); letter-spacing: .12em; text-transform: uppercase; transform: none; color: var(--ew-color-fg-muted); }\n'
    + '  '+d+' .ew-card__header { background: transparent; color: var(--ew-color-fg-default); border-block-end: 1px solid var(--ew-color-border-subtle); }\n'
    + '  '+d+' .ew-card__header :is(h2,h3) { text-transform: none; letter-spacing: -.015em; }\n'
    + '  '+d+' .ew-card::before, '+d+' .ew-card::after, '+d+' .ew-button::before { display: none; }\n'
    + '  '+d+' .ew-button:not([data-variant="secondary"]):not([data-variant="ghost"])::before, '+d+' .ew-dialog::before, '+d+' .ew-toast::before { display: none; }\n'
    + '  '+d+' :is(.ew-dialog,.ew-toast) { box-shadow: none; }\n'
    + '  '+d+' .ew-toast { border-radius: var(--ew-structure-surface-radius); padding-inline: 14px; }\n'
    + '  '+d+' .ew-dialog h2 { text-transform: none; letter-spacing: -.02em; }\n'
    + '  '+d+' .ew-button { font-family: var(--ew-font-body); text-transform: none; letter-spacing: 0; box-shadow: none; }\n'
    + '  '+d+' .ew-button:not([data-variant="secondary"]):not([data-variant="ghost"]) { background: var(--ew-color-action-bg); }\n'
    + '  '+mid+' :is(.ew-button,.ew-icon-button,.ew-chip,.ew-badge) { border-radius: 6px; }\n'
    + '  '+s+' :is(.ew-button,.ew-icon-button) { border-radius: 18px 8px; }\n'
    + '  '+d+' :is(.ew-card__body,.ew-card__footer) { padding-block-end: var(--ew-card-pad, 16px); }\n';
  return rules
    + '  '+s+' { --ew-structure-surface-radius: 26px; --ew-structure-button-shadow: none; --ew-structure-card-shadow: none; --ew-structure-field-radius: 14px; }\n'
    + palette(s,['#41664e','#fff9ec'],['#b9d39c','#203529'])
    + palette(mid,['#76513c','#fff9ec'],['#dfb68c','#30251c'])
    + '  '+s+' .ew-hero__stage { background: '+organic+' center / cover no-repeat; }\n'
    + '  '+mid+' .ew-hero__stage { background: '+mcm+' center / cover no-repeat; }\n'
    + '  '+s+' :is(.ew-card,.ew-media-card,.ew-stat) { border-radius: 26px 12px 26px 12px; box-shadow: none; }\n'
    + '  '+mid+' :is(.ew-card,.ew-media-card,.ew-stat) { border-radius: 8px; box-shadow: none; }\n'
    + '  '+s+' :is(.ew-badge,.ew-chip) { border-radius: 999px; }\n'
    + '  '+muted(id,'organic',' .ew-hero__stage')+', '+muted(id,'mcm',' .ew-hero__stage')+' { background: none; }\n';
}

export function decoDialectCss(id) {
  const s=scope(id,'riviera');
  return palette(s,['#245c85','#fff5df'],['#f2ca73','#223a4b'])
    + '  '+s+' .ew-hero { display: flex; flex-direction: column; padding: 0; min-height: 0; }\n'
    + '  '+s+' .ew-hero__backdrop { position: relative; inset: auto; width: min(100%,560px); height: auto; aspect-ratio: 2; transform: none; mask: none; background: '+riviera+' center / contain no-repeat; }\n'
    + '  '+s+' .ew-hero__panel { width: 100%; border: 0; box-shadow: none; background: none; }\n'
    + '  '+s+' :is(.ew-hero__fan,.ew-hero__rays), '+s+' .ew-hero__panel::after { display: none; }\n'
    + '  '+s+' :is(.ew-card,.ew-dialog,.ew-media-card) { border-radius: 4px; }\n'
    + '  '+s+' .ew-card__header { border-block-end: 3px double var(--ew-color-border-strong); }\n'
    + '  '+s+' .ew-table th { letter-spacing: .08em; }\n'
    + '  '+muted(id,'riviera',' .ew-hero__backdrop')+' { background: none; display: none; }\n';
}

export function groovyDialectCss(id) {
  const s=scope(id,'liquid');
  return palette(s,['#83345c','#fff2dc'],['#f3a878','#342039'])
    + '  '+s+' :is(.ew-hero__stage,.ew-hero__backdrop) { background: '+liquid+' center bottom / 100% auto no-repeat; }\n'
    + '  '+s+' .ew-hero__fan { display: none; }\n'
    + '  '+s+' .ew-card::after { background: none; }\n'
    + '  '+s+' :is(.ew-card,.ew-stat) { border-radius: 30px 14px 30px 14px; }\n'
    + '  '+s+' :is(.ew-chip,.ew-badge) { border-radius: 18px 5px; letter-spacing: .015em; }\n'
    + '  '+muted(id,'liquid',' .ew-hero__stage')+', '+muted(id,'liquid',' .ew-hero__backdrop')+' { background: none; }\n'
    + '  '+s+' .ew-card__header { border-radius: 30px 14px; border-block-end: 1px solid var(--ew-color-border-subtle); }\n';
}

export function memphisDialectCss(id) {
  const s=scope(id,'new-wave');
  return palette(s,['#a92d61','#fff7ef'],['#f5a5c4','#282230'])
    + '  '+s+' :is(.ew-card,.ew-stat,.ew-media-card) { border-radius: 0; box-shadow: none; }\n'
    + '  '+s+' .ew-card__header { border-inline-start: 5px solid var(--ew-color-action-bg); padding-inline-start: 1rem; letter-spacing: -.025em; }\n'
    + '  '+s+' :is(.ew-hero,.ew-hero__stage)::before, '+s+' :is(.ew-hero,.ew-hero__stage)::after { display: none; }\n'
    + '  '+s+' .ew-hero { background-image: none; border-block-width: 3px; }\n'
    + '  '+s+' .ew-hero__title { font-family: var(--ew-font-body); font-weight: 700; letter-spacing: -.055em; line-height: .95; text-transform: uppercase; font-size: clamp(2.6rem, 6.5vw, 5.6rem); }\n'
    + '  '+s+' .ew-hero__stage { background: '+newWave+' right bottom / min(45%, 360px) auto no-repeat; }\n'
    + '  '+s+' :is(.ew-chip,.ew-badge) { background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default); box-shadow: none; border-radius: 0; letter-spacing: .045em; }\n'
    + '  '+s+' .ew-table { box-shadow: none; }\n'
    + '  '+muted(id,'new-wave',' .ew-hero__stage')+' { background: none; }\n';
}
