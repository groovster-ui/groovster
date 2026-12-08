# Charts

`ew-chart` is one HTML figure for every era. The geometry is calculated in `packages/charts`. Era CSS paints it. A page can ship the SVG as static markup. Call `renderChart(spec)` only when the numbers change.

## Contract

The figure carries `data-variant`: `line`, `area`, `bar`, `bar-horizontal`, `sparkline`, `donut`, or `gauge`.

- `.ew-chart__title` and `.ew-chart__summary` state the name and the numbers.
- The SVG is `role="img"` and is labelled by that title and summary.
- `.ew-chart__series` is one time series. Several groups share one scale.
- `.ew-chart__band` is a threshold band on that same scale.
- `.ew-chart__legend` names each series, band, and low mark. Color is not the only label.
- `.ew-chart__readings` is a native disclosure with the same numbers.
- `.is-empty` omits the SVG and shows `.ew-chart__empty`.

`data-tone` is `1`, `2`, `3`, `heat`, `cool`, or `low`. Tone `2` lines are dashed. The active era supplies the ink through `--ew-color-action-bg`, `--ew-color-fg-default`, `--ew-color-danger-bg`, the surface, the border, and the body and mono faces. Do not put a fill or a font on the path.

## Samples

Hearth (`demos/apps/hearth/index.html`) shows a day in a fictional house: indoor and outdoor temperature with heat and cool bands, humidity, daily energy, an air-quality gauge, an energy-mix donut, battery bars, and two sparklines.

`demos/showcase/charts.html` repeats those charts plus the empty state. The playground discovers it because the page has `data-groovster-root` and loads `shell.js`, which accepts `era`, `mode`, `band`, `dialect`, `density`, and `embed` on the query string.

Regenerate the static SVG after a geometry change:

```bash
node scripts/render-chart-fixtures.mjs
```

The canonical snippet in `spec/components/chart.json` is `canonicalMarkup()`. Keep it under 600 characters.
