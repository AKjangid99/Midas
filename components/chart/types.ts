import { Candle } from '@/lib/types';

export type ChartCandle = Omit<Candle, 'time'> & { time: number };

export type ChartRange = {
    bars: number;
    moved: boolean;
};

export type ChartHostProps = {
    candles: Candle[];

    /** The newest candle, updated in place without resetting pan/zoom. */
    live?: Candle | null;

    onCrosshair?: (candle: Candle | null) => void;

    onRange?: (range: ChartRange) => void;

    onReachStart?: () => void;
};

export type ChartHandle = {

    fitContent: () => void;
};

export function prependedCount(previous: Candle[], next: Candle[]): number {
    const added = next.length - previous.length;
    if (previous.length === 0 || added <= 0) return 0;

    const sameNewest = next[next.length - 1].time === previous[previous.length - 1].time;
    return sameNewest && next[added].time === previous[0].time ? added : 0;
}

export function toChartCandles(candles: Candle[]): ChartCandle[] {
    return candles.map((candle) => ({
        ...candle,
        time: Math.floor(candle.time / 1000),
    }));
}
