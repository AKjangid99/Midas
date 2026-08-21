export type MockPosition = {
    id: string;
    symbol: string;
    side: 'long' | 'short';
    /** Position size in the base asset. */
    size: number;
    entryPrice: number;
    markPrice: number;
    liquidationPrice: number;
    leverage: number;
    /** Collateral locked against the position, in USD. */
    margin: number;
    /** Funding paid (negative) or received (positive) so far, in USD. */
    funding: number;
};

export type MockFill = {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    price: number;
    quantity: number;
    /** Taker/maker fee charged on the fill, in USD. */
    fee: number;
    role: 'maker' | 'taker';
    /** ISO timestamp of the execution. */
    timestamp: string;
};

export const MOCK_POSITIONS: MockPosition[] = [
    {
        id: 'pos-1',
        symbol: 'BTC-PERP',
        side: 'long',
        size: 0.45,
        entryPrice: 103_120.5,
        markPrice: 105_230.4,
        liquidationPrice: 94_880.0,
        leverage: 10,
        margin: 4_640.42,
        funding: -12.84,
    },
    {
        id: 'pos-2',
        symbol: 'ETH-PERP',
        side: 'short',
        size: 3.2,
        entryPrice: 4_182.1,
        markPrice: 4_210.85,
        liquidationPrice: 4_720.0,
        leverage: 5,
        margin: 2_676.54,
        funding: 4.19,
    },
    {
        id: 'pos-3',
        symbol: 'SOL-PERP',
        side: 'long',
        size: 120,
        entryPrice: 198.42,
        markPrice: 204.16,
        liquidationPrice: 172.3,
        leverage: 8,
        margin: 2_976.3,
        funding: -1.06,
    },
];

export const MOCK_FILLS: MockFill[] = [
    {
        id: 'fill-1',
        symbol: 'BTC-PERP',
        side: 'buy',
        price: 103_120.5,
        quantity: 0.25,
        fee: 12.89,
        role: 'taker',
        timestamp: '2026-08-21T09:42:11Z',
    },
    {
        id: 'fill-2',
        symbol: 'BTC-PERP',
        side: 'buy',
        price: 103_118.0,
        quantity: 0.2,
        fee: 4.12,
        role: 'maker',
        timestamp: '2026-08-21T09:41:03Z',
    },
    {
        id: 'fill-3',
        symbol: 'ETH-PERP',
        side: 'sell',
        price: 4_182.1,
        quantity: 3.2,
        fee: 6.69,
        role: 'taker',
        timestamp: '2026-08-20T18:07:55Z',
    },
    {
        id: 'fill-4',
        symbol: 'SOL-PERP',
        side: 'buy',
        price: 198.42,
        quantity: 120,
        fee: 8.93,
        role: 'taker',
        timestamp: '2026-08-20T14:22:40Z',
    },
    {
        id: 'fill-5',
        symbol: 'SOL-PERP',
        side: 'sell',
        price: 201.05,
        quantity: 40,
        fee: 1.61,
        role: 'maker',
        timestamp: '2026-08-19T21:15:09Z',
    },
];

/** Unrealised PnL in USD — mark vs entry, signed by side. */
export function positionPnl(position: MockPosition): number {
    const direction = position.side === 'long' ? 1 : -1;
    return (position.markPrice - position.entryPrice) * position.size * direction;
}

/** Unrealised PnL as a percentage of the margin backing the position. */
export function positionPnlPercent(position: MockPosition): number {
    return (positionPnl(position) / position.margin) * 100;
}

export function positionNotional(position: MockPosition): number {
    return position.markPrice * position.size;
}
