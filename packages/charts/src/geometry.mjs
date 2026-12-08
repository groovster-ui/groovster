/**
 * Chart geometry. Numbers in, coordinates out.
 * This module does not choose colors, fonts, or era decoration.
 */

export function formatNumber(value) {
  if (!Number.isFinite(value)) throw new Error('Expected a finite number');
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function fmt(value) {
  if (!Number.isFinite(value)) throw new Error('Expected a finite coordinate');
  const rounded = Math.round(value * 100) / 100;
  return String(rounded);
}

function finite(value, label) {
  if (!Number.isFinite(value)) throw new Error(`${label} is not a finite number`);
  return value;
}

export function extent(values, fallback = { min: 0, max: 1 }) {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    finite(value, 'extent value');
    if (value < min) min = value;
    if (value > max) max = value;
  }
  if (!Number.isFinite(min)) return { ...fallback };
  if (min === max) return { min: min - 1, max: max + 1 };
  return { min, max };
}

function padOf(spec, fallback) {
  return { ...fallback, ...(spec.pad || {}) };
}

function plotOf(width, height, pad) {
  return {
    x: pad.left,
    y: pad.top,
    w: width - pad.left - pad.right,
    h: height - pad.top - pad.bottom,
    width,
    height,
  };
}

export function yScale(domainMin, domainMax, plot) {
  const span = domainMax - domainMin || 1;
  return (value) => plot.y + plot.h - ((value - domainMin) / span) * plot.h;
}

export function xScale(domainMin, domainMax, plot) {
  const span = domainMax - domainMin || 1;
  return (value) => plot.x + ((value - domainMin) / span) * plot.w;
}

function linePath(points) {
  return points.map((point, index) => `${index ? 'L' : 'M'}${fmt(point.sx)} ${fmt(point.sy)}`).join(' ');
}

function polar(cx, cy, radius, degrees) {
  const radians = (degrees * Math.PI) / 180;
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)];
}

export function arcLine(cx, cy, radius, startDeg, sweepDeg) {
  const end = startDeg + sweepDeg;
  const [x0, y0] = polar(cx, cy, radius, startDeg);
  const [x1, y1] = polar(cx, cy, radius, end);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M${fmt(x0)} ${fmt(y0)} A${fmt(radius)} ${fmt(radius)} 0 ${large} 1 ${fmt(x1)} ${fmt(y1)}`;
}

function wedge(cx, cy, outer, inner, startDeg, sweepDeg) {
  const end = startDeg + sweepDeg;
  const large = sweepDeg > 180 ? 1 : 0;
  const [x0, y0] = polar(cx, cy, outer, startDeg);
  const [x1, y1] = polar(cx, cy, outer, end);
  const [x2, y2] = polar(cx, cy, inner, end);
  const [x3, y3] = polar(cx, cy, inner, startDeg);
  return `M${fmt(x0)} ${fmt(y0)} A${fmt(outer)} ${fmt(outer)} 0 ${large} 1 ${fmt(x1)} ${fmt(y1)} L${fmt(x2)} ${fmt(y2)} A${fmt(inner)} ${fmt(inner)} 0 ${large} 0 ${fmt(x3)} ${fmt(y3)} Z`;
}

function mappedSeries(series, xOf, yOf) {
  return series.map((item, index) => {
    const points = item.points.map((point) => ({
      x: finite(point.x, `${item.id || index} x`),
      y: finite(point.y, `${item.id || index} y`),
      label: point.label || '',
      sx: xOf(point),
      sy: yOf(point.y),
      tone: point.tone || item.tone || String((index % 3) + 1),
    }));
    return {
      id: item.id || `series-${index + 1}`,
      label: item.label || `Series ${index + 1}`,
      tone: item.tone || String((index % 3) + 1),
      points,
      d: linePath(points),
    };
  });
}

function lineGeometry(spec) {
  const spark = spec.variant === 'sparkline';
  const width = spec.width || (spark ? 120 : 360);
  const height = spec.height || (spark ? 36 : 180);
  const pad = padOf(spec, spark
    ? { top: 3, right: 3, bottom: 3, left: 3 }
    : { top: 12, right: 12, bottom: 24, left: 36 });
  const plot = plotOf(width, height, pad);
  const values = spec.series.flatMap((series) => series.points.map((point) => point.y));
  const xs = spec.series[0].points.map((point) => point.x);
  const yDomain = {
    min: spec.yMin ?? extent(values).min,
    max: spec.yMax ?? extent(values).max,
  };
  const xDomain = {
    min: spec.xMin ?? extent(xs).min,
    max: spec.xMax ?? extent(xs).max,
  };
  const sy = yScale(yDomain.min, yDomain.max, plot);
  const sx = xScale(xDomain.min, xDomain.max, plot);
  const series = mappedSeries(spec.series, (point) => sx(point.x), sy);
  const showAxes = spec.axes !== false && !spark;
  const bands = (spec.bands || []).map((band) => {
    const y0 = sy(band.max);
    const y1 = sy(band.min);
    return {
      id: band.id,
      label: band.label,
      tone: band.tone || 'heat',
      x: plot.x,
      y: Math.min(y0, y1),
      width: plot.w,
      height: Math.abs(y1 - y0),
    };
  });
  const ticks = showAxes ? (spec.yTicks || niceTicks(yDomain.min, yDomain.max)).map((value) => ({
    value,
    label: formatNumber(value),
    x: plot.x - 6,
    y: sy(value),
  })) : [];
  const xLabels = showAxes ? series[0].points.map((point) => ({
    label: point.label,
    x: point.sx,
    y: plot.y + plot.h + 15,
  })).filter((item) => item.label) : [];
  const baseline = sy(yDomain.min);
  return {
    kind: spec.variant,
    width,
    height,
    plot,
    yDomain,
    series: series.map((item) => ({
      ...item,
      area: spec.variant === 'area'
        ? `${item.d} L${fmt(item.points.at(-1).sx)} ${fmt(baseline)} L${fmt(item.points[0].sx)} ${fmt(baseline)} Z`
        : '',
    })),
    bands,
    ticks,
    xLabels,
    axis: showAxes ? { x1: plot.x, y1: baseline, x2: plot.x + plot.w, y2: baseline } : null,
  };
}

function barGeometry(spec) {
  const width = spec.width || 360;
  const height = spec.height || 180;
  const pad = padOf(spec, { top: 12, right: 12, bottom: 24, left: 36 });
  const plot = plotOf(width, height, pad);
  const points = spec.series[0].points;
  const yDomain = {
    min: spec.yMin ?? 0,
    max: spec.yMax ?? extent(points.map((point) => point.y)).max,
  };
  const sy = yScale(yDomain.min, yDomain.max, plot);
  const slot = plot.w / points.length;
  const barWidth = slot * 0.62;
  const baseline = sy(yDomain.min);
  const bars = points.map((point, index) => {
    const y = sy(point.y);
    const top = Math.min(y, baseline);
    return {
      label: point.label || formatNumber(point.x),
      value: point.y,
      tone: point.tone || spec.series[0].tone || '1',
      x: plot.x + index * slot + (slot - barWidth) / 2,
      y: top,
      width: barWidth,
      height: Math.abs(baseline - y),
      labelX: plot.x + index * slot + slot / 2,
      labelY: plot.y + plot.h + 15,
    };
  });
  const ticks = (spec.yTicks || niceTicks(yDomain.min, yDomain.max)).map((value) => ({
    value,
    label: formatNumber(value),
    x: plot.x - 6,
    y: sy(value),
  }));
  return {
    kind: 'bar',
    width,
    height,
    plot,
    yDomain,
    series: [{ id: spec.series[0].id, label: spec.series[0].label, tone: spec.series[0].tone || '1', bars }],
    ticks,
    axis: { x1: plot.x, y1: baseline, x2: plot.x + plot.w, y2: baseline },
  };
}

function horizontalGeometry(spec) {
  const width = spec.width || 400;
  const points = spec.series[0].points;
  const height = spec.height || Math.max(120, points.length * 36 + 24);
  const pad = padOf(spec, { top: 12, right: 16, bottom: 16, left: 136 });
  const plot = plotOf(width, height, pad);
  const xDomain = {
    min: spec.yMin ?? 0,
    max: spec.yMax ?? extent(points.map((point) => point.y)).max,
  };
  const sx = xScale(xDomain.min, xDomain.max, plot);
  const slot = plot.h / points.length;
  const barHeight = Math.min(18, slot * 0.55);
  const bars = points.map((point, index) => {
    const cy = plot.y + index * slot + slot / 2;
    return {
      label: point.label || '',
      value: point.y,
      tone: point.tone || (spec.lowAt != null && point.y < spec.lowAt ? 'low' : (spec.series[0].tone || '1')),
      x: plot.x,
      y: cy - barHeight / 2,
      width: Math.max(0, sx(point.y) - plot.x),
      height: barHeight,
      labelX: 8,
      labelY: cy,
    };
  });
  return {
    kind: 'bar-horizontal',
    width,
    height,
    plot,
    yDomain: xDomain,
    series: [{ id: spec.series[0].id, label: spec.series[0].label, tone: spec.series[0].tone || '1', bars }],
    ticks: [],
  };
}

function donutGeometry(spec) {
  const width = spec.width || 180;
  const height = spec.height || 180;
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) * 0.38;
  const inner = outer * 0.62;
  const total = spec.parts.reduce((sum, part) => sum + finite(part.value, part.id || 'slice'), 0);
  let angle = 270;
  const slices = spec.parts.map((part, index) => {
    const sweep = total ? (part.value / total) * 360 : 0;
    const path = sweep >= 359.9
      ? `${wedge(cx, cy, outer, inner, angle, 180)} ${wedge(cx, cy, outer, inner, angle + 180, 179.9)}`
      : wedge(cx, cy, outer, inner, angle, Math.max(sweep, 0.01));
    angle += sweep;
    return {
      id: part.id || `slice-${index + 1}`,
      label: part.label,
      value: part.value,
      tone: part.tone || String((index % 3) + 1),
      d: path,
    };
  });
  return {
    kind: 'donut',
    width,
    height,
    total,
    center: { x: cx, y: cy, label: spec.centerLabel || formatNumber(total) },
    slices,
  };
}

function gaugeGeometry(spec) {
  const width = spec.width || 200;
  const height = spec.height || 132;
  const cx = width / 2;
  const cy = height - 28;
  const radius = Math.min(width * 0.36, cy - 16);
  const min = spec.min ?? 0;
  const max = spec.max ?? 100;
  const value = finite(spec.value, 'gauge value');
  const span = max - min || 1;
  const fraction = Math.min(1, Math.max(0, (value - min) / span));
  const marks = (spec.marks || []).map((mark) => {
    const markFraction = Math.min(1, Math.max(0, (mark.value - min) / span));
    const degrees = 180 + 180 * markFraction;
    const [x0, y0] = polar(cx, cy, radius + 8, degrees);
    const [x1, y1] = polar(cx, cy, radius + 16, degrees);
    return { label: mark.label, x1: x0, y1: y0, x2: x1, y2: y1 };
  });
  return {
    kind: 'gauge',
    width,
    height,
    value,
    min,
    max,
    center: { x: cx, y: cy - radius * 0.42, label: spec.valueLabel || formatNumber(value) },
    track: arcLine(cx, cy, radius, 180, 180),
    valueArc: fraction > 0 ? arcLine(cx, cy, radius, 180, 180 * fraction) : '',
    marks,
  };
}

function niceStep(rough) {
  const pow = 10 ** Math.floor(Math.log10(rough));
  const scaled = rough / pow;
  const nice = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
  return nice * pow;
}

export function niceTicks(min, max, count = 4) {
  const span = max - min || 1;
  const step = niceStep(span / (count - 1));
  const start = Math.ceil((min - step * 0.001) / step) * step;
  const ticks = [];
  for (let value = start; value <= max + step * 0.001; value += step) {
    const rounded = Math.round(value * 1000) / 1000;
    if (rounded >= min - 0.001 && rounded <= max + 0.001) ticks.push(rounded);
  }
  return ticks.length ? ticks : [min, max];
}

export function chartGeometry(spec) {
  if (spec.empty) return { kind: spec.variant, empty: true };
  if (spec.variant === 'donut') {
    if (!spec.parts?.length) return { kind: 'donut', empty: true };
    return donutGeometry(spec);
  }
  if (spec.variant === 'gauge') {
    if (!Number.isFinite(spec.value)) return { kind: 'gauge', empty: true };
    return gaugeGeometry(spec);
  }
  if (!spec.series?.length || !spec.series.some((series) => series.points?.length)) {
    return { kind: spec.variant, empty: true };
  }
  if (spec.variant === 'bar') return barGeometry(spec);
  if (spec.variant === 'bar-horizontal') return horizontalGeometry(spec);
  if (spec.variant === 'line' || spec.variant === 'area' || spec.variant === 'sparkline') return lineGeometry(spec);
  throw new Error(`Unknown chart variant ${spec.variant}`);
}
