import { API_URL } from '@/lib/config';
import { Balance, Candle, Fill, Order, Position } from '@/lib/types';

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setToken(next: string | null) {
    token = next;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
    onUnauthorized = handler;
}

type RequestOptions = {
    method?: 'GET' | 'POST';
    body?: unknown;
    auth?: boolean;
};

// Failed calls return `{ error }` (or `{ success: false, error }`) with a
// 400/401/404. That message is what the UI shows.
async function request<T>(
    path: string,
    { method = 'GET', body, auth = true }: RequestOptions = {}
): Promise<T> {
    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                ...(body ? { 'Content-Type': 'application/json' } : {}),
                ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error('Cannot reach the server.');
    }

    const data = await response.json().catch(() => null);

    if (response.status === 401 && auth && token) onUnauthorized?.();

    if (!response.ok || data?.success === false) {
        throw new Error(data?.error ?? data?.msg ?? `Request failed (${response.status})`);
    }

    return data as T;
}

// A few fields come back as strings, so coerce everything numeric.
function num(value: unknown, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function positiveOrUndefined(value: unknown): number | undefined {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

// UI speaks buy/sell, the backend speaks long/short.
export const toApiSide = (side: 'buy' | 'sell') => (side === 'buy' ? 'long' : 'short');
export const fromApiSide = (side: string): 'buy' | 'sell' => (side === 'long' ? 'buy' : 'sell');

// ── Auth ────────────────────────────────────────────────────────────────

export type Session = {
    token: string;
    user: { username: string };
};

type AuthResponse = {
    token: string;
    user?: { username?: string; name?: string };
};

async function authenticate(path: string, username: string, password: string): Promise<Session> {
    const response = await request<AuthResponse>(path, {
        method: 'POST',
        body: { username, password },
        auth: false,
    });

    return {
        token: response.token,
        user: { username: response.user?.username ?? response.user?.name ?? username },
    };
}

export const signIn = (username: string, password: string) =>
    authenticate('/signin', username, password);

export const signUp = (username: string, password: string) =>
    authenticate('/signup', username, password);

// ── Trading ─────────────────────────────────────────────────────────────

export type NewOrder = {
    symbol: string;
    side: 'buy' | 'sell';
    orderType: 'limit' | 'market';
    quantity: number;
    /** Limit price, or the current market price for market orders. */
    price: number;
    leverage?: number;
    /** Percent, market orders only. */
    slippage?: number;
};

export type OrderFill = {
    orderId: string;
    price: number;
    quantity: number;
    symbol: string;
    createdAt: string;
};

// Fallbacks for callers that don't pass leverage / slippage explicitly.
const DEFAULT_LEVERAGE = 1;
const DEFAULT_SLIPPAGE = 1;

export async function createOrder(order: NewOrder): Promise<{ orderId: string; fills: OrderFill[] }> {
    const common = {
        symbol: order.symbol,
        side: toApiSide(order.side),
        price: order.price,
        qty: order.quantity,
        leverage: order.leverage ?? DEFAULT_LEVERAGE,
    };

    const response = await request<{
        orderId: string;
        fills?: { takerOrderId: string; price: number; qty: number; symbol: string; createdAt: string }[];
    }>('/createorder', {
        method: 'POST',
        body:
            order.orderType === 'limit'
                ? { type: 'limit', ...common }
                : { type: 'market', ...common, slipage: order.slippage ?? DEFAULT_SLIPPAGE },
    });

    return {
        orderId: response.orderId,
        fills: (response.fills ?? []).map((fill) => ({
            orderId: String(fill.takerOrderId ?? response.orderId),
            price: num(fill.price),
            quantity: num(fill.qty),
            symbol: fill.symbol,
            createdAt: fill.createdAt,
        })),
    };
}

// Cancelling needs the order's own price and side, not just its id.
export async function cancelOrder(order: Order) {
    await request('/cancelorder', {
        method: 'POST',
        body: {
            orderId: order.id,
            symbol: order.symbol,
            price: order.price,
            side: toApiSide(order.side),
        },
    });
}

export async function getBalance(): Promise<Balance> {
    const response = await request<{ available?: unknown; locked?: unknown }>('/getuserbalance');
    return { available: num(response.available), locked: num(response.locked) };
}

export async function getPositions(): Promise<Position[]> {
    const rows = await request<
        {
            symbol: string;
            side: 'long' | 'short';
            qty: unknown;
            margin: unknown;
            // sic: the backend spells it "avrage".
            avragePrice: unknown;
            liquidationPrice: unknown;
            markPrice?: unknown;
            unrealisedPnl?: unknown;
        }[]
    >('/getposition');

    return rows.map((row) => {
        const entryPrice = num(row.avragePrice);

        return {
            id: `${row.symbol}:${row.side}`,
            symbol: row.symbol,
            side: row.side,
            size: num(row.qty),
            entryPrice,
            markPrice: positiveOrUndefined(row.markPrice) ?? entryPrice,
            liquidationPrice: positiveOrUndefined(row.liquidationPrice),
            margin: positiveOrUndefined(row.margin),
            unrealisedPnl: num(row.unrealisedPnl),
        };
    });
}

// Every order the user ever placed, newest first. Written behind the scenes,
// so a just-placed order can take about a second to show up.
export async function getOrders(): Promise<Order[]> {
    const rows = await request<
        {
            orderId: string;
            symbol: string;
            side: string;
            type?: string;
            qty: unknown;
            price?: unknown;
            status?: Order['status'];
        }[]
    >('/getorder');

    return rows.map((row) => {
        const price = row.price == null ? undefined : num(row.price);

        return {
            id: String(row.orderId),
            symbol: row.symbol,
            side: fromApiSide(row.side),
            orderType: row.type === 'market' ? 'market' : 'limit',
            price,
            quantity: num(row.qty),
            status: row.status ?? 'open',
        };
    });
}


export async function getFills(limit = 100): Promise<Fill[]> {
    const rows = await request<
        {
            id: string;
            symbol: string;
            price: unknown;
            qty: unknown;
            side: string;
            role?: string;
            createdAt: string;
        }[]
    >(`/fills?limit=${limit}`);

    return rows.map((row) => ({
        id: String(row.id),
        symbol: row.symbol,
        side: fromApiSide(row.side),
        price: num(row.price),
        quantity: num(row.qty),
        role: row.role === 'maker' ? 'maker' : 'taker',
        timestamp: row.createdAt,
    }));
}

export async function addBalance(amount: number) {
    await request('/addbalance', { method: 'POST', body: { amount } });
}

// ── Market data ─────────────────────────────────────────────────────────

export const getMarkets = () => request<string[]>('/markets', { auth: false });

export type DepthLevel = {
    price: number;
    size: number;
    orders: { orderId: string; remainingQty: number }[];
};

export type DepthSnapshot = {
    /** Stream cursor: deltas at or before this must be dropped. */
    seq: string;
    asks: DepthLevel[];
    bids: DepthLevel[];
};

export async function getDepth(symbol: string): Promise<DepthSnapshot> {
    const response = await request<{
        seq: string;
        asks: { price: unknown; size: unknown; orders?: { orderId: string; remainingQty: unknown }[] }[];
        bids: { price: unknown; size: unknown; orders?: { orderId: string; remainingQty: unknown }[] }[];
    }>('/getdepth', { method: 'POST', body: { symbol }, auth: false });

    const level = (row: { price: unknown; size: unknown; orders?: { orderId: string; remainingQty: unknown }[] }) => ({
        price: num(row.price),
        size: num(row.size),
        orders: (row.orders ?? []).map((order) => ({
            orderId: order.orderId,
            remainingQty: num(order.remainingQty),
        })),
    });

    return {
        seq: response.seq,
        asks: response.asks.map(level),
        bids: response.bids.map(level),
    };
}

export async function getCandles(
    symbol: string,
    interval: string,
    from: number,
    to: number,
    limit: number
): Promise<Candle[]> {
    const query = new URLSearchParams({
        symbol,
        interval,
        // Epoch ms is rejected by the running backend ("Invalid candle query"),
        // even though the contract says either works. ISO is accepted.
        from: new Date(from).toISOString(),
        to: new Date(to).toISOString(),
        limit: String(limit),
    });

    const rows = await request<
        { time: string; open: unknown; high: unknown; low: unknown; close: unknown; volume: unknown }[]
    >(`/candles?${query}`, { auth: false });

    // `time` is an ISO string, the chart wants epoch ms.
    return rows.map((row) => ({
        time: new Date(row.time).getTime(),
        open: num(row.open),
        high: num(row.high),
        low: num(row.low),
        close: num(row.close),
        volume: num(row.volume),
    }));
}
