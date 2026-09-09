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
};

export type ChartHandle = {

    fitContent: () => void;
};

export function toChartCandles(candles: Candle[]): ChartCandle[] {
    return candles.map((candle) => ({
        ...candle,
        time: Math.floor(candle.time / 1000),
    }));
}
