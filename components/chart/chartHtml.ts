import { LIGHTWEIGHT_CHARTS_BUNDLE } from './lightweightChartsBundle';

import {
    CANDLE_SERIES_OPTIONS,
    CHART_OPTIONS,
    CHART_THEME,
    DEFAULT_VISIBLE,
    LOAD_OLDER_WITHIN,
    RIGHT_OFFSET,
    VOLUME_SCALE_MARGINS,
    VOLUME_SERIES_OPTIONS,
} from './chartOptions';


const CHART_BOOTSTRAP = `
const chart = LightweightCharts.createChart(container, ${JSON.stringify(CHART_OPTIONS)});

const candleSeries = chart.addSeries(
    LightweightCharts.CandlestickSeries,
    ${JSON.stringify(CANDLE_SERIES_OPTIONS)}
);

const volumeSeries = chart.addSeries(
    LightweightCharts.HistogramSeries,
    ${JSON.stringify(VOLUME_SERIES_OPTIONS)}
);

volumeSeries.priceScale().applyOptions({
    scaleMargins: ${JSON.stringify(VOLUME_SCALE_MARGINS)},
});

let series = [];
let lastReported;

// A programmatic fit also fires the range subscription. Ignore those events
// for a beat so they are not mistaken for the user panning.
let quietUntil = 0;

function setData(candles) {
    series = candles;

    candleSeries.setData(candles);

    volumeSeries.setData(candles.map(volumeBar));

    fitContent();
}

// Older history for the left edge: put it in front, then shift the view by the
// same number of bars so what the user is looking at doesn't jump.
function prepend(older) {
    const first = series[0];
    const fresh = first
        ? older.filter(function (candle) { return candle.time < first.time; })
        : older;
    if (fresh.length === 0) return;

    const range = chart.timeScale().getVisibleLogicalRange();
    quietUntil = Date.now() + 250;

    series = fresh.concat(series);
    candleSeries.setData(series);
    volumeSeries.setData(series.map(volumeBar));

    if (range) {
        chart.timeScale().setVisibleLogicalRange({
            from: range.from + fresh.length,
            to: range.to + fresh.length,
        });
    }

    checkStart();
}

// Ask for more history when the oldest loaded candle is close to coming on screen.
function checkStart() {
    const range = chart.timeScale().getVisibleLogicalRange();
    if (range && range.from < ${LOAD_OLDER_WITHIN}) post({ type: 'reachStart' });
}

// Volume bars are tinted by the candle they belong to, at low opacity so they
// stay behind the price action.
function volumeBar(candle) {
    return {
        time: candle.time,
        value: candle.volume,
        color: candle.close >= candle.open
            ? '${CHART_THEME.up}55'
            : '${CHART_THEME.down}55',
    };
}

// Live tick: replace the newest candle (or append a new one) without touching
// the visible range, so the user's pan/zoom survives.
function update(candle) {
    const last = series[series.length - 1];

    if (last && last.time === candle.time) series[series.length - 1] = candle;
    else series.push(candle);

    candleSeries.update(candle);
    volumeSeries.update(volumeBar(candle));
}

// The series is deliberately deep so there is somewhere to pan back to, so the
// default view is the newest DEFAULT_VISIBLE candles rather than all of it.
function fitContent() {
    quietUntil = Date.now() + 250;

    const last = series.length;

    chart.timeScale().setVisibleLogicalRange({
        from: Math.max(last - ${DEFAULT_VISIBLE}, 0),
        to: last + ${RIGHT_OFFSET},
    });

    chart.priceScale('right').applyOptions({ autoScale: true });

    post({ type: 'range', bars: visibleBars(), moved: false });
    checkStart();
}

function visibleBars() {
    const range = chart.timeScale().getVisibleLogicalRange();
    return range ? Math.round(range.to - range.from) : 0;
}

chart.timeScale().subscribeVisibleLogicalRangeChange(function () {
    if (Date.now() < quietUntil) return;

    post({ type: 'range', bars: visibleBars(), moved: true });
    checkStart();
});

chart.subscribeCrosshairMove(function (param) {
    // Off the plot: fall back to the newest candle.
    const time = param.time;
    const match = time === undefined
        ? undefined
        : series.find(function (candle) { return candle.time === time; });

    const key = match ? match.time : null;
    if (key === lastReported) return;
    lastReported = key;

    post({ type: 'crosshair', candle: match || null });
});

post({ type: 'ready' });
`;

export function buildChartHtml(): string {
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    background: ${CHART_THEME.background};
    overflow: hidden;
    /* The chart owns every gesture; stop the WebView from panning the page. */
    touch-action: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  #chart { width: 100%; height: 100%; }
</style>
</head>
<body>
<div id="chart"></div>
<script>${LIGHTWEIGHT_CHARTS_BUNDLE}</script>
<script>
(function () {
  const container = document.getElementById('chart');

  function post(message) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(message));
    }
  }

  ${CHART_BOOTSTRAP}

  window.__chart = { setData: setData, prepend: prepend, update: update, fitContent: fitContent };
})();
</script>
</body>
</html>`;
}
