export type Candle = {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};

export type Timeframe = '1H' | '4H' | '1D' | '1W';

export const TIMEFRAMES: Timeframe[] = ['1H', '4H', '1D', '1W'];

const INTERVAL_MS: Record<Timeframe, number> = {
    '1H': 60 * 60 * 1000,
    '4H': 4 * 60 * 60 * 1000,
    '1D': 24 * 60 * 60 * 1000,
    '1W': 7 * 24 * 60 * 60 * 1000,
};

// Longer candles swing further, so scale the per-step volatility with them.
const VOLATILITY: Record<Timeframe, number> = {
    '1H': 0.004,
    '4H': 0.009,
    '1D': 0.021,
    '1W': 0.048,
};

export const CANDLE_COUNT = 60;

// Deterministic PRNG — the same symbol/timeframe always draws the same chart,
// so the series does not reshuffle on every render.
function mulberry32(seed: number) {
    let state = seed >>> 0;

    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function hashString(value: string) {
    let hash = 2166136261;

    for (let i = 0; i < value.length; i += 1) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return hash >>> 0;
}

// Markets store display strings like "$105,230.40".
export function parsePrice(price: string): number {
    const parsed = Number(price.replace(/[^0-9.]/g, ''));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
}

/**
 * Builds a candle series that ends at `lastPrice`, walking backwards from the
 * current time so the newest candle sits on the right edge of the chart.
 */
export function buildCandles(
    symbol: string,
    timeframe: Timeframe,
    lastPrice: number,
    count = CANDLE_COUNT
): Candle[] {
    const random = mulberry32(hashString(`${symbol}:${timeframe}`));

    const interval = INTERVAL_MS[timeframe];
    const volatility = VOLATILITY[timeframe];

    // Candles are generated oldest-first, so start from a drifted-back price
    // and let the walk land near lastPrice.
    const drift = (random() - 0.5) * 0.25;
    let price = lastPrice * (1 - drift);

    const now = Date.now();
    const candles: Candle[] = [];

    for (let i = 0; i < count; i += 1) {
        const open = price;

        // Mild pull back toward the final price keeps the series from wandering.
        const pull = (lastPrice - open) / lastPrice * 0.08;
        const change = ((random() - 0.5) * 2 * volatility) + pull;

        const close = Math.max(open * (1 + change), 0.01);

        const wick = volatility * (0.4 + random() * 0.9);
        const high = Math.max(open, close) * (1 + wick * random());
        const low = Math.min(open, close) * (1 - wick * random());

        // Bigger moves trade heavier.
        const volume = (0.35 + random()) * (1 + Math.abs(change) / volatility);

        candles.push({
            time: now - (count - 1 - i) * interval,
            open,
            high,
            low,
            close,
            volume,
        });

        price = close;
    }

    // Pin the newest close to the market's quoted price.
    const last = candles[candles.length - 1];
    last.close = lastPrice;
    last.high = Math.max(last.high, lastPrice);
    last.low = Math.min(last.low, lastPrice);

    return candles;
}
