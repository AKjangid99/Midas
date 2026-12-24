export type Timeframe = '1m' | '5m' | '15m' | '1H' | '4H' | '1D';

export const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1H', '4H', '1D'];


export const INTERVALS: Record<Timeframe, { api: string; ms: number }> = {
    '1m': { api: '1m', ms: 60 * 1000 },
    '5m': { api: '5m', ms: 5 * 60 * 1000 },
    '15m': { api: '15m', ms: 15 * 60 * 1000 },
    '1H': { api: '1h', ms: 60 * 60 * 1000 },
    '4H': { api: '4h', ms: 4 * 60 * 60 * 1000 },
    '1D': { api: '1d', ms: 24 * 60 * 60 * 1000 },
};

export type Candle = {
    /** Bucket start, epoch ms. */
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};

/** Backend symbols are "BTC_USDC"; `symbol` is the unique key. */
export type Market = {
    symbol: string;
    base: string;
    quote: string;
    price: number;
    /** Price 24h ago, so the change can be recomputed on every live trade. */
    open: number;
    high: number;
    low: number;
    /** Approximate 24h quote volume, summed from hourly candles. */
    volume: number;
    /** Last 24 hourly closes. */
    sparkline: number[];
    favorite: boolean;
};

export type Position = {
    /** The backend has no position id, so this is `${symbol}:${side}`. */
    id: string;
    symbol: string;
    side: 'long' | 'short';
    size: number;
    entryPrice: number;
    markPrice: number;
    liquidationPrice?: number;
    margin?: number;
    unrealisedPnl: number;
};

export type Order = {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    orderType: 'limit' | 'market';
    price?: number;
    quantity: number;
    filledQuantity: number;
    status: 'open' | 'partiallyFilled' | 'filled' | 'cancelled';
    createdAt?: string;
};

export type Fill = {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    price: number;
    quantity: number;
    role: 'maker' | 'taker';
    timestamp: string;
};

export type Balance = {
    available: number;
    locked: number;
};
