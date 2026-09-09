import { Market } from '@/lib/types';

export function usd(value: number, digits = 2) {
    return `$${value.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    })}`;
}

// Prices span $100k down to cents, so precision follows magnitude.
export function priceDecimals(value: number) {
    if (value >= 1000) return 0;
    if (value >= 10) return 2;
    if (value >= 1) return 3;
    return 5;
}

export function formatPrice(value: number, decimals = priceDecimals(value)) {
    return value.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

export function usdPrice(value: number) {
    return `$${formatPrice(value)}`;
}

export function formatCompact(value: number) {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;
    return `$${value.toFixed(0)}`;
}

export function formatChange(value: number) {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

/** 24h change in percent. */
export function marketChange(market: Pick<Market, 'price' | 'open'>) {
    return market.open > 0 ? ((market.price - market.open) / market.open) * 100 : 0;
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
    USDC: '#2775CA',
};

export function tokenColor(base: string): string {
    return TOKEN_COLORS[base] ?? '#6B7280';
}
