# Chart

> Generated from `spec/components/chart.json`. Do not hand-edit.

Static SVG chart for a line, area, bars, sparkline, donut, or gauge. Series and threshold bands share one scale. The summary states the values.

## Canonical HTML

```html
<figure class="ew-chart" data-variant="line"><figcaption class="ew-chart__caption"><span class="ew-chart__title" id="c1-title">Indoor</span> <span class="ew-chart__summary" id="c1-summary">Indoor is 68°F now, between 64 and 71°F.</span></figcaption><svg class="ew-chart__svg" viewBox="0 0 120 48" role="img" aria-labelledby="c1-title c1-summary"><g class="ew-chart__series" data-series="indoor" data-tone="1"><path class="ew-chart__line" d="M4 26.86 L41.33 32.57 L78.67 12.57 L116 21.14"></path></g></svg></figure>
```

## Imports

- `@groovster/css/chart.css`
- `@groovster/css/eras/<era>.css`

## Variants

- **variant** (`data-variant`): line | area | bar | bar-horizontal | sparkline | donut | gauge (default: line)

## ARIA

- Role: figure
- The figure summary states the values. The SVG is an image labelled by the title and summary.
- Do not use color as the only sign of a series, a threshold, or a low battery. Name each one in the legend or the summary.

## Do

- Keep one HTML tree and set data-era on an ancestor. Compute geometry apart from the era CSS.
- Put every series and threshold band on one scale, and repeat the numbers in the summary.

## Don't

- Do not encode a value by color alone, and do not load a chart library.
- Do not restyle series with a display face or change the path to decorate an era.
