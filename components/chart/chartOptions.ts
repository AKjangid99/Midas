import { Colors } from '@/theme/theme';

// Volume shares the bottom of the price pane instead of getting its own box —
// the same 18% split the hand-drawn chart used.
const VOLUME_FRACTION = 0.18;

// Right-hand gutter for price labels.
const AXIS_WIDTH = 62;

/** Candles across the plot when the chart opens or is reset. */
export const DEFAULT_VISIBLE = 55;

/** Empty slots past the newest candle — the margin every trading app leaves. */
export const RIGHT_OFFSET = 6;

export const LOAD_OLDER_WITHIN = 15;

/** Chart colours, shared by the WebView build and the web build. */
export const CHART_THEME = {
    background: Colors.background,
    grid: Colors.chartGrid,
    text: Colors.textTertiary,
    up: Colors.chartUp,
    down: Colors.chartDown,
} as const;

/**
 * Chart options shared by both platforms. Kept as a plain object so the web
 * host can pass it straight to createChart() and the native host can serialise
 * it into the WebView.
 */
export const CHART_OPTIONS = {
    autoSize: true,
    layout: {
        background: { color: CHART_THEME.background },
        textColor: CHART_THEME.text,
        fontSize: 10,
        // The chart renders inside a WebView/canvas without the app's Geist
        // fonts, so use the platform monospace for the axis numbers.
        fontFamily: "ui-monospace, Menlo, 'Roboto Mono', monospace",
        attributionLogo: false,
    },
    grid: {
        vertLines: { color: CHART_THEME.grid },
        horzLines: { color: CHART_THEME.grid },
    },
    rightPriceScale: {
        borderColor: CHART_THEME.grid,
        minimumWidth: AXIS_WIDTH,
    },
    timeScale: {
        borderColor: CHART_THEME.grid,
        timeVisible: true,
        secondsVisible: false,
        rightOffset: RIGHT_OFFSET,
    },
    crosshair: {
        // 0 === Normal: the crosshair follows the finger instead of snapping.
        mode: 0,
        vertLine: { color: CHART_THEME.text, width: 1, style: 2, labelBackgroundColor: Colors.surfaceElevated },
        horzLine: { color: CHART_THEME.text, width: 1, style: 2, labelBackgroundColor: Colors.surfaceElevated },
    },
    handleScroll: true,
    handleScale: true,
} as const;

export const CANDLE_SERIES_OPTIONS = {
    upColor: CHART_THEME.up,
    downColor: CHART_THEME.down,
    borderUpColor: CHART_THEME.up,
    borderDownColor: CHART_THEME.down,
    wickUpColor: CHART_THEME.up,
    wickDownColor: CHART_THEME.down,
} as const;

export const VOLUME_SERIES_OPTIONS = {
    // An empty id puts the histogram on its own overlay scale, layered under
    // the candles rather than stealing width from the price axis.
    priceScaleId: '',
    priceFormat: { type: 'volume' as const },
} as const;

export const VOLUME_SCALE_MARGINS = {
    top: 1 - VOLUME_FRACTION,
    bottom: 0,
} as const;
