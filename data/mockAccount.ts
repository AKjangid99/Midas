/** Free collateral in the mock account, before anything is posted as margin. */
export const ACCOUNT_BALANCE = 25_000;

export type MockProfile = {
    username: string;
    email: string;
    /** Wallet the account trades from — shown truncated in the UI. */
    address: string;
    /** VIP fee tier the account currently sits in. */
    tier: string;
    makerFee: number;
    takerFee: number;
    /** ISO timestamp of when the account was created. */
    joinedAt: string;
};

export type MockBalance = {
    asset: string;
    name: string;
    /** Amount held, in units of the asset. */
    amount: number;
    /** Mark price used to value the holding, in USD. */
    price: number;
    /** Whether the asset counts toward trading collateral. */
    collateral: boolean;
};

export type MockTransfer = {
    id: string;
    type: 'deposit' | 'withdraw';
    asset: string;
    amount: number;
    status: 'completed' | 'pending';
    timestamp: string;
};

export type MockAccountStats = {
    /** Rolling 30 day traded notional, in USD. */
    volume30d: number;
    /** Fees paid over the same window, in USD. */
    fees30d: number;
    /** Funding paid (negative) or received (positive) all time, in USD. */
    fundingAllTime: number;
    /** Realised PnL all time, in USD. */
    realisedPnl: number;
    trades30d: number;
};

export const MOCK_PROFILE: MockProfile = {
    username: 'ankur.eth',
    email: 'jangidankur60@gmail.com',
    address: '0x7A3f9C21b4E8d05Fa61c9B7e2D4c88Ae3F0b91d6',
    tier: 'VIP 2',
    makerFee: 0.0002,
    takerFee: 0.0005,
    joinedAt: '2025-11-04T10:12:00Z',
};

export const MOCK_BALANCES: MockBalance[] = [
    { asset: 'USDC', name: 'USD Coin', amount: 25_000, price: 1, collateral: true },
    { asset: 'BTC', name: 'Bitcoin', amount: 0.1842, price: 105_230.4, collateral: true },
    { asset: 'ETH', name: 'Ethereum', amount: 2.35, price: 4_210.85, collateral: true },
    { asset: 'SOL', name: 'Solana', amount: 48.6, price: 204.16, collateral: false },
];

export const MOCK_TRANSFERS: MockTransfer[] = [
    {
        id: 'tx-1',
        type: 'deposit',
        asset: 'USDC',
        amount: 10_000,
        status: 'completed',
        timestamp: '2026-08-19T11:30:00Z',
    },
    {
        id: 'tx-2',
        type: 'withdraw',
        asset: 'USDC',
        amount: 2_500,
        status: 'pending',
        timestamp: '2026-08-18T16:04:00Z',
    },
    {
        id: 'tx-3',
        type: 'deposit',
        asset: 'ETH',
        amount: 1.5,
        status: 'completed',
        timestamp: '2026-08-12T08:55:00Z',
    },
];

export const MOCK_STATS: MockAccountStats = {
    volume30d: 1_284_500,
    fees30d: 486.21,
    fundingAllTime: -142.68,
    realisedPnl: 3_812.44,
    trades30d: 214,
};

/** USD value of a holding at its mark price. */
export function balanceValue(balance: MockBalance): number {
    return balance.amount * balance.price;
}

/** Shortened wallet address, e.g. `0x7A3f…91d6`. */
export function shortAddress(address: string): string {
    return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
