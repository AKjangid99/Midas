export type Market = {
    symbol: string;
    // Ticker without the contract suffix — "BTC" for "BTC-PERP".
    base: string;
    name: string;
    price: string;
    change: string;
    high: string;
    low: string;
    volume: string;
    funding: string;
    favorite: boolean;
    type: 'perp' | 'spot';
    maxLeverage: number;
};

export const MARKETS: Market[] = [
    {
        symbol: 'BTC-PERP',
        base: 'BTC',
        name: 'Bitcoin',
        price: '$105,230.40',
        change: '+1.24%',
        high: '$106,880',
        low: '$103,410',
        volume: '$1.42B',
        funding: '+0.0091%',
        favorite: true,
        type: 'perp',
        maxLeverage: 50,
    },
    {
        symbol: 'ETH-PERP',
        base: 'ETH',
        name: 'Ethereum',
        price: '$4,210.85',
        change: '-0.32%',
        high: '$4,298',
        low: '$4,155',
        volume: '$684.2M',
        funding: '-0.0043%',
        favorite: false,
        type: 'perp',
        maxLeverage: 50,
    },
    {
        symbol: 'SOL-PERP',
        base: 'SOL',
        name: 'Solana',
        price: '$182.14',
        change: '+2.18%',
        high: '$186.90',
        low: '$176.20',
        volume: '$231.7M',
        funding: '+0.0125%',
        favorite: true,
        type: 'perp',
        maxLeverage: 20,
    },
    {
        symbol: 'XRP-PERP',
        base: 'XRP',
        name: 'Ripple',
        price: '$2.4130',
        change: '+4.86%',
        high: '$2.4890',
        low: '$2.2705',
        volume: '$198.4M',
        funding: '+0.0210%',
        favorite: false,
        type: 'perp',
        maxLeverage: 20,
    },
    {
        symbol: 'DOGE-PERP',
        base: 'DOGE',
        name: 'Dogecoin',
        price: '$0.31420',
        change: '-3.41%',
        high: '$0.32980',
        low: '$0.30640',
        volume: '$126.9M',
        funding: '-0.0182%',
        favorite: false,
        type: 'perp',
        maxLeverage: 20,
    },
    {
        symbol: 'AVAX-PERP',
        base: 'AVAX',
        name: 'Avalanche',
        price: '$41.28',
        change: '+0.94%',
        high: '$42.60',
        low: '$40.15',
        volume: '$88.3M',
        funding: '+0.0067%',
        favorite: false,
        type: 'perp',
        maxLeverage: 20,
    },
    {
        symbol: 'ARB-PERP',
        base: 'ARB',
        name: 'Arbitrum',
        price: '$0.8642',
        change: '-1.77%',
        high: '$0.8910',
        low: '$0.8455',
        volume: '$54.1M',
        funding: '-0.0098%',
        favorite: false,
        type: 'perp',
        maxLeverage: 10,
    },
    {
        symbol: 'LINK-PERP',
        base: 'LINK',
        name: 'Chainlink',
        price: '$24.86',
        change: '+5.62%',
        high: '$25.40',
        low: '$23.20',
        volume: '$47.8M',
        funding: '+0.0243%',
        favorite: false,
        type: 'perp',
        maxLeverage: 20,
    },
    {
        symbol: 'BTC',
        base: 'BTC',
        name: 'Bitcoin',
        price: '$105,230.40',
        change: '+1.24%',
        high: '$106,880',
        low: '$103,410',
        volume: '$902.5M',
        funding: '—',
        favorite: false,
        type: 'spot',
        maxLeverage: 1,
    },
    {
        symbol: 'ETH',
        base: 'ETH',
        name: 'Ethereum',
        price: '$4,210.85',
        change: '-0.32%',
        high: '$4,298',
        low: '$4,155',
        volume: '$410.6M',
        funding: '—',
        favorite: false,
        type: 'spot',
        maxLeverage: 1,
    },
    {
        symbol: 'SOL',
        base: 'SOL',
        name: 'Solana',
        price: '$182.14',
        change: '+2.18%',
        high: '$186.90',
        low: '$176.20',
        volume: '$164.2M',
        favorite: false,
        funding: '—',
        type: 'spot',
        maxLeverage: 1,
    },
];

export const DEFAULT_SYMBOL = 'BTC-PERP';

export function findMarket(symbol?: string): Market {
    return (
        MARKETS.find((market) => market.symbol === symbol) ??
        MARKETS.find((market) => market.symbol === DEFAULT_SYMBOL)!
    );
}

const SUFFIXES: Record<string, number> = {
    K: 1e3,
    M: 1e6,
    B: 1e9,
    T: 1e12,
};

// "$1.42B" -> 1_420_000_000, so volumes can be summed and sorted.
export function parseCompact(value: string): number {
    const match = value.match(/([\d.]+)\s*([KMBT])?/i);

    if (!match) return 0;

    const amount = Number(match[1]);

    if (!Number.isFinite(amount)) return 0;

    return amount * (SUFFIXES[(match[2] ?? '').toUpperCase()] ?? 1);
}

export function formatCompact(value: number): string {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;

    return `$${value.toFixed(0)}`;
}

// "+1.24%" -> 1.24, "-0.32%" -> -0.32
export function parseChange(change: string): number {
    const parsed = Number(change.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
}

// Stable per-asset accent, so BTC is always the same colour everywhere.
const TOKEN_COLORS: Record<string, string> = {
    BTC: '#F7931A',
    ETH: '#8A92B2',
    SOL: '#14F195',
    XRP: '#23A2D9',
    DOGE: '#C3A634',
    AVAX: '#E84142',
    ARB: '#2D9CDB',
    LINK: '#2A5ADA',
};

export function tokenColor(base: string): string {
    return TOKEN_COLORS[base] ?? '#6B7280';
}
