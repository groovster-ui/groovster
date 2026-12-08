/**
 * Fictional Hearth readings. The same arrays feed the summaries and the SVG.
 */
import { formatNumber } from './geometry.mjs';
import { renderChart, seriesSummary } from './markup.mjs';

const HOURS = ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p'];
const INDOOR = [66, 65, 64, 67, 69, 71, 70, 68];
const OUTDOOR = [44, 41, 39, 43, 52, 56, 51, 46];
const HUMIDITY = [52, 55, 58, 54, 47, 43, 45, 50];
const DRAW = [0.4, 0.5, 1.1, 0.8, 0.7, 0.9, 1.6, 1.3];
const DAYS = [
  ['Mon', 18.1],
  ['Tue', 15.2],
  ['Wed', 19.4],
  ['Thu', 17.6],
  ['Fri', 22.8],
  ['Sat', 21.1],
  ['Sun', 16.4],
];
const MIX = [
  { id: 'heat', label: 'Heating 9.4 kWh', value: 9.4, tone: '1' },
  { id: 'light', label: 'Lighting 2.1 kWh', value: 2.1, tone: '2' },
  { id: 'other', label: 'Other 3.6 kWh', value: 3.6, tone: '3' },
];
const BATTERIES = [
  ['Door sensor', 18],
  ['Leak sensor', 64],
  ['Shade remote', 81],
  ['Thermostat', 92],
];

function points(labels, values) {
  return labels.map((label, index) => ({ x: index, y: values[index], label }));
}

function columnTable(labels, columns) {
  return labels.map((label, index) => [label, ...columns.map((column) => formatNumber(column.values[index]) + column.unit)]);
}

export function temperatureSpec() {
  const indoor = points(HOURS, INDOOR);
  const outdoor = points(HOURS, OUTDOOR);
  const summary = `${seriesSummary('Indoor', indoor, '°F')} ${seriesSummary('Outdoor', outdoor, '°F')} Heat runs at 66°F and below. Cooling runs at 74°F and above.`;
  return {
    id: 'temp',
    variant: 'line',
    title: 'Indoor temperature',
    summary,
    yMin: 36,
    yMax: 80,
    yTicks: [40, 60, 74, 80],
    series: [
      { id: 'indoor', label: 'Indoor, solid', tone: '1', points: indoor },
      { id: 'outdoor', label: 'Outdoor, dashed', tone: '2', points: outdoor },
    ],
    bands: [
      { id: 'heat', label: 'Heat at 66°F and below', tone: 'heat', min: 62, max: 66 },
      { id: 'cool', label: 'Cooling at 74°F and above', tone: 'cool', min: 74, max: 78 },
    ],
    readingsLabel: 'Temperature readings',
    tableCaption: 'Indoor and outdoor temperature in degrees Fahrenheit',
    tableHead: ['Time', 'Indoor °F', 'Outdoor °F'],
    tableRows: columnTable(HOURS, [
      { values: INDOOR, unit: '' },
      { values: OUTDOOR, unit: '' },
    ]),
  };
}

export function humiditySpec() {
  const series = points(HOURS, HUMIDITY);
  return {
    id: 'humidity',
    variant: 'area',
    title: 'Humidity',
    summary: seriesSummary('Humidity', series, '%'),
    yMin: 30,
    yMax: 70,
    yTicks: [30, 50, 70],
    series: [{ id: 'humidity', label: 'Relative humidity', tone: '1', points: series }],
    readingsLabel: 'Humidity readings',
    tableCaption: 'Relative humidity through the day',
    tableHead: ['Time', 'Humidity'],
    tableRows: columnTable(HOURS, [{ values: HUMIDITY, unit: '%' }]),
  };
}

export function energySpec() {
  const series = DAYS.map(([label, value], index) => ({ x: index, y: value, label }));
  const values = DAYS.map((day) => day[1]);
  const high = DAYS.reduce((best, day) => (day[1] > best[1] ? day : best));
  const low = Math.min(...values);
  const highValue = Math.max(...values);
  return {
    id: 'energy',
    variant: 'bar',
    title: 'Energy',
    summary: `${high[0]} is the high day at ${formatNumber(high[1])} kWh. The week runs from ${formatNumber(low)} to ${formatNumber(highValue)} kWh.`,
    yMin: 0,
    yMax: 28,
    series: [{ id: 'kwh', label: 'Kilowatt hours', tone: '1', points: series }],
    readingsLabel: 'Daily energy',
    tableCaption: 'Fictional daily energy use',
    tableHead: ['Day', 'kWh'],
    tableRows: DAYS.map(([label, value]) => [label, formatNumber(value)]),
  };
}

export function airSpec() {
  return {
    id: 'air',
    variant: 'gauge',
    title: 'Air quality',
    summary: 'Air quality is 42 of 150. Marks sit at 50 and 100. Lower is cleaner in this sample.',
    value: 42,
    min: 0,
    max: 150,
    valueLabel: '42',
    marks: [
      { value: 50, label: '50' },
      { value: 100, label: '100' },
    ],
    legendItems: [
      { tone: '1', label: 'Index 42' },
      { tone: '2', label: 'Marks at 50 and 100' },
    ],
    readingsLabel: 'Air quality reading',
    tableCaption: 'Sample air quality index',
    tableHead: ['Measure', 'Value'],
    tableRows: [['Index', '42 of 150'], ['First mark', '50'], ['Second mark', '100']],
  };
}

export function mixSpec() {
  const total = MIX.reduce((sum, part) => sum + part.value, 0);
  return {
    id: 'mix',
    variant: 'donut',
    title: 'Energy mix',
    summary: `Heating is 9.4 of ${formatNumber(total)} kWh today. Lighting is 2.1 and other loads are 3.6.`,
    parts: MIX,
    centerLabel: formatNumber(total),
    readingsLabel: 'Energy mix',
    tableCaption: 'Today share of fictional kilowatt hours',
    tableHead: ['Load', 'kWh'],
    tableRows: MIX.map((part) => [part.label.replace(/ [\d.]+ kWh$/, ''), formatNumber(part.value)]),
  };
}

export function batterySpec() {
  const pointsForBars = BATTERIES.map(([label, value], index) => ({
    x: index,
    y: value,
    label: `${label} ${formatNumber(value)}%`,
  }));
  const lowest = BATTERIES.reduce((best, item) => (item[1] < best[1] ? item : best));
  const highest = BATTERIES.reduce((best, item) => (item[1] > best[1] ? item : best));
  return {
    id: 'battery',
    variant: 'bar-horizontal',
    title: 'Battery levels',
    summary: `${lowest[0]} is lowest at ${formatNumber(lowest[1])}%. ${highest[0]} is highest at ${formatNumber(highest[1])}%.`,
    yMin: 0,
    yMax: 100,
    lowAt: 20,
    lowLabel: 'Below 20%',
    series: [{ id: 'charge', label: 'Charge', tone: '1', points: pointsForBars }],
    readingsLabel: 'Battery readings',
    tableCaption: 'Sensor battery charge',
    tableHead: ['Sensor', 'Charge'],
    tableRows: BATTERIES.map(([label, value]) => [label, `${formatNumber(value)}%`]),
  };
}

export function indoorSparkSpec() {
  const series = points(HOURS, INDOOR);
  return {
    id: 'indoor-spark',
    variant: 'sparkline',
    size: 'sm',
    title: 'Indoor today',
    summary: seriesSummary('Indoor', series, '°F'),
    yMin: 60,
    yMax: 74,
    legend: false,
    table: false,
    series: [{ id: 'indoor', label: 'Indoor', tone: '1', points: series }],
  };
}

export function drawSparkSpec() {
  const series = points(HOURS, DRAW);
  return {
    id: 'draw-spark',
    variant: 'sparkline',
    size: 'sm',
    title: 'Draw today',
    summary: seriesSummary('Draw', series, ' kW'),
    yMin: 0,
    yMax: 2,
    legend: false,
    table: false,
    series: [{ id: 'draw', label: 'Draw', tone: '1', points: series }],
  };
}

export function emptySpec() {
  return {
    id: 'porch-motion',
    variant: 'line',
    title: 'Porch motion',
    summary: 'No porch motion readings in this sample.',
    empty: true,
    emptyLabel: 'No readings yet.',
  };
}

export function canonicalSpec() {
  const series = [
    { x: 0, y: 66 },
    { x: 1, y: 64 },
    { x: 2, y: 71 },
    { x: 3, y: 68 },
  ];
  return {
    id: 'c1',
    variant: 'line',
    title: 'Indoor',
    summary: seriesSummary('Indoor', series, '°F'),
    width: 120,
    height: 48,
    pad: { top: 4, right: 4, bottom: 4, left: 4 },
    yMin: 60,
    yMax: 74,
    axes: false,
    legend: false,
    table: false,
    series: [{ id: 'indoor', label: 'Indoor', tone: '1', points: series }],
  };
}

export function hearthCharts() {
  return {
    indoorSpark: renderChart(indoorSparkSpec()),
    drawSpark: renderChart(drawSparkSpec()),
    readings: [
      temperatureSpec(),
      humiditySpec(),
      energySpec(),
      airSpec(),
      mixSpec(),
      batterySpec(),
    ].map((spec) => renderChart(spec)),
  };
}

export function galleryCharts() {
  return [
    ...hearthCharts().readings,
    renderChart(indoorSparkSpec()),
    renderChart(emptySpec()),
  ];
}

export function canonicalMarkup() {
  return renderChart(canonicalSpec());
}
