export type Market = {
    symbol: string;
    name: string;
    price: string;
    change: string;
    high: string;
    low: string;
    volume: string;
    funding: string;
    favorite: boolean;
    type: 'perp' | 'spot';
};

export const MARKETS: Market[] = [
    {
        symbol: 'BTC-PERP',
        name: 'Bitcoin',
        price: '$105,230.40',
        change: '+1.24%',
        high: '$106,880',
        low: '$103,410',
        volume: '$1.42B',
        funding: '+0.0091%',
        favorite: true,
        type: 'perp',
    },
    {
        symbol: 'ETH-PERP',
        name: 'Ethereum',
        price: '$4,210.85',
        change: '-0.32%',
        high: '$4,298',
        low: '$4,155',
        volume: '$684.2M',
        funding: '-0.0043%',
        favorite: false,
        type: 'perp',
    },
    {
        symbol: 'SOL-PERP',
        name: 'Solana',
        price: '$182.14',
        change: '+2.18%',
        high: '$186.90',
        low: '$176.20',
        volume: '$231.7M',
        funding: '+0.0125%',
        favorite: true,
        type: 'perp',
    },
    {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: '$105,230.40',
        change: '+1.24%',
        high: '$106,880',
        low: '$103,410',
        volume: '$902.5M',
        funding: '—',
        favorite: false,
        type: 'spot',
    },
];

export const DEFAULT_SYMBOL = 'BTC-PERP';

export function findMarket(symbol?: string): Market {
    return (
        MARKETS.find((market) => market.symbol === symbol) ??
        MARKETS.find((market) => market.symbol === DEFAULT_SYMBOL)!
    );
}
