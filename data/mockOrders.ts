export type MockOrder = {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    orderType: 'limit' | 'market';
    price?: number;
    quantity: number;
    status: 'open' | 'filled' | 'cancelled';
};
export const MOCK_ORDERS: MockOrder[] = [
    {
        id: 'ord-1',
        symbol: 'BTC-PERP',
        side: 'buy',
        orderType: 'limit',
        price: 101_500,
        quantity: 0.15,
        status: 'open',
    },
    {
        id: 'ord-2',
        symbol: 'ETH-PERP',
        side: 'sell',
        orderType: 'limit',
        price: 4_450,
        quantity: 1.5,
        status: 'open',
    },
    {
        id: 'ord-3',
        symbol: 'SOL-PERP',
        side: 'sell',
        orderType: 'limit',
        price: 215.5,
        quantity: 60,
        status: 'open',
    },
];
