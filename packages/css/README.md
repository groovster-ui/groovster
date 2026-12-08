# @groovster/css

Generated CSS for Era Widgets. **Published files import nothing** — link what you need:

```html
<link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />
<div data-era="deco" data-mode="light">…</div>
```

The file on disk is `dist/era-widgets.css`. Fonts requested by that bundle are `dist/fonts/*.woff2`. Bundlers can still import `@groovster/css/era-widgets.css`.

Do not hand-edit `dist/`; run `pnpm gen` from the monorepo.
