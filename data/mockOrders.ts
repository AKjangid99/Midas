export type MockOrder = {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    orderType: 'limit' | 'market';
    price?: number;
    quantity: number;
    status: 'open' | 'filled' | 'cancelled';
};