/**
 * Turns chart geometry into the ew-chart HTML contract.
 * Classes and text only. Era CSS assigns paint.
 */
import { chartGeometry, fmt, formatNumber } from './geometry.mjs';

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function caption(id, spec) {
  return `<figcaption class="ew-chart__caption"><span class="ew-chart__title" id="${id}-title">${esc(spec.title)}</span> <span class="ew-chart__summary" id="${id}-summary">${esc(spec.summary)}</span></figcaption>`;
}

function legend(items) {
  if (!items.length) return '';
  const rows = items.map((item) => `<li data-tone="${esc(item.tone)}">${esc(item.label)}</li>`).join('');
  return `<ul class="ew-chart__legend">${rows}</ul>`;
}

function table(spec) {
  if (spec.table === false) return '';
  const rows = spec.tableRows || [];
  if (!rows.length) return '';
  const head = spec.tableHead.map((cell) => `<th scope="col">${esc(cell)}</th>`).join('');
  const body = rows.map((row) => `<tr>${row.map((cell, index) => (
    index === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`
  )).join('')}</tr>`).join('');
  return `<details class="ew-chart__readings"><summary>${esc(spec.readingsLabel || 'Readings')}</summary><table class="ew-chart__table"><caption>${esc(spec.tableCaption || spec.title)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></details>`;
}

function svgOpen(geometry, labelledBy) {
  return `<svg class="ew-chart__svg" viewBox="0 0 ${geometry.width} ${geometry.height}" role="img" aria-labelledby="${labelledBy}">`;
}

function ticks(geometry) {
  if (!geometry.ticks?.length) return '';
  const lines = geometry.ticks.map((tick) => `<line class="ew-chart__grid" x1="${fmt(geometry.plot.x)}" y1="${fmt(tick.y)}" x2="${fmt(geometry.plot.x + geometry.plot.w)}" y2="${fmt(tick.y)}"></line>`).join('');
  const labels = geometry.ticks.map((tick) => `<text class="ew-chart__tick" x="${fmt(tick.x)}" y="${fmt(tick.y)}" text-anchor="end" dominant-baseline="middle">${esc(tick.label)}</text>`).join('');
  return `${lines}${labels}`;
}

function xLabels(items) {
  return (items || []).map((item) => `<text class="ew-chart__tick" x="${fmt(item.x)}" y="${fmt(item.y)}" text-anchor="middle">${esc(item.label)}</text>`).join('');
}

function axis(geometry) {
  if (!geometry.axis) return '';
  const { x1, y1, x2, y2 } = geometry.axis;
  return `<line class="ew-chart__axis" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"></line>`;
}

function lineSvg(geometry, labelledBy) {
  const bands = (geometry.bands || []).map((band) => `<rect class="ew-chart__band" data-tone="${esc(band.tone)}" x="${fmt(band.x)}" y="${fmt(band.y)}" width="${fmt(band.width)}" height="${fmt(band.height)}"></rect>`).join('');
  const series = geometry.series.map((item) => {
    const shape = geometry.kind === 'area'
      ? `<path class="ew-chart__area" d="${item.area}"></path>`
      : `<path class="ew-chart__line" d="${item.d}"></path>`;
    return `<g class="ew-chart__series" data-series="${esc(item.id)}" data-tone="${esc(item.tone)}">${shape}</g>`;
  }).join('');
  return `${svgOpen(geometry, labelledBy)}${bands}${ticks(geometry)}${axis(geometry)}${series}${xLabels(geometry.xLabels)}</svg>`;
}

function barSvg(geometry, labelledBy) {
  const bars = geometry.series[0].bars.map((bar) => `<rect class="ew-chart__bar" data-tone="${esc(bar.tone)}" x="${fmt(bar.x)}" y="${fmt(bar.y)}" width="${fmt(bar.width)}" height="${fmt(bar.height)}"></rect>`).join('');
  const labels = geometry.series[0].bars.map((bar) => `<text class="ew-chart__tick" x="${fmt(bar.labelX)}" y="${fmt(bar.labelY)}" text-anchor="middle">${esc(bar.label)}</text>`).join('');
  return `${svgOpen(geometry, labelledBy)}${ticks(geometry)}${axis(geometry)}${bars}${labels}</svg>`;
}

function horizontalSvg(geometry, labelledBy) {
  const bars = geometry.series[0].bars.map((bar) => {
    const label = `<text class="ew-chart__label" x="${fmt(bar.labelX)}" y="${fmt(bar.labelY)}" dominant-baseline="middle">${esc(bar.label)}</text>`;
    const rect = `<rect class="ew-chart__bar" data-tone="${esc(bar.tone)}" x="${fmt(bar.x)}" y="${fmt(bar.y)}" width="${fmt(bar.width)}" height="${fmt(bar.height)}"></rect>`;
    return label + rect;
  }).join('');
  return `${svgOpen(geometry, labelledBy)}${bars}</svg>`;
}

function donutSvg(geometry, labelledBy) {
  const slices = geometry.slices.map((slice) => `<path class="ew-chart__slice" data-series="${esc(slice.id)}" data-tone="${esc(slice.tone)}" d="${slice.d}"></path>`).join('');
  const center = `<text class="ew-chart__value" x="${fmt(geometry.center.x)}" y="${fmt(geometry.center.y)}" text-anchor="middle" dominant-baseline="middle">${esc(geometry.center.label)}</text>`;
  return `${svgOpen(geometry, labelledBy)}${slices}${center}</svg>`;
}

function gaugeSvg(geometry, labelledBy) {
  const marks = geometry.marks.map((mark) => `<line class="ew-chart__mark" x1="${fmt(mark.x1)}" y1="${fmt(mark.y1)}" x2="${fmt(mark.x2)}" y2="${fmt(mark.y2)}"></line>`).join('');
  const value = geometry.valueArc ? `<path class="ew-chart__gauge-value" data-tone="1" d="${geometry.valueArc}"></path>` : '';
  const center = `<text class="ew-chart__value" x="${fmt(geometry.center.x)}" y="${fmt(geometry.center.y)}" text-anchor="middle" dominant-baseline="middle">${esc(geometry.center.label)}</text>`;
  return `${svgOpen(geometry, labelledBy)}<path class="ew-chart__gauge-track" d="${geometry.track}"></path>${value}${marks}${center}</svg>`;
}

function legendItems(spec, geometry) {
  if (spec.legend === false || geometry.empty) return [];
  if (geometry.kind === 'donut') return geometry.slices.map((slice) => ({ tone: slice.tone, label: slice.label }));
  if (geometry.kind === 'gauge') return spec.legendItems || [];
  const items = [];
  if (geometry.kind === 'line' || geometry.kind === 'area' || geometry.kind === 'sparkline') {
    for (const series of geometry.series) items.push({ tone: series.tone, label: series.label });
    for (const band of geometry.bands || []) items.push({ tone: band.tone, label: band.label });
  } else if (geometry.series?.[0]) {
    items.push({ tone: geometry.series[0].tone || '1', label: geometry.series[0].label });
    if (geometry.series[0].bars?.some((bar) => bar.tone === 'low')) {
      items.push({ tone: 'low', label: spec.lowLabel || 'Below the marked level' });
    }
  }
  return items;
}

export function renderChart(spec) {
  const id = spec.id || 'chart';
  const geometry = chartGeometry(spec);
  const size = spec.size ? ` data-size="${esc(spec.size)}"` : '';
  if (geometry.empty) {
    return `<figure class="ew-chart is-empty" data-variant="${esc(spec.variant)}"${size}>${caption(id, spec)}<p class="ew-chart__empty">${esc(spec.emptyLabel || 'No readings yet.')}</p></figure>`;
  }
  const labelledBy = `${id}-title ${id}-summary`;
  const graphic = geometry.kind === 'bar'
    ? barSvg(geometry, labelledBy)
    : geometry.kind === 'bar-horizontal'
      ? horizontalSvg(geometry, labelledBy)
      : geometry.kind === 'donut'
        ? donutSvg(geometry, labelledBy)
        : geometry.kind === 'gauge'
          ? gaugeSvg(geometry, labelledBy)
          : lineSvg(geometry, labelledBy);
  return `<figure class="ew-chart" data-variant="${esc(spec.variant)}"${size}>${caption(id, spec)}${graphic}${legend(legendItems(spec, geometry))}${table(spec)}</figure>`;
}

export function seriesSummary(name, points, unit) {
  const values = points.map((point) => point.y);
  const last = values.at(-1);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return `${name} is ${formatNumber(last)}${unit} now, between ${formatNumber(min)} and ${formatNumber(max)}${unit}.`;
}
