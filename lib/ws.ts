import { WS_URL } from '@/lib/config';

export type Trade = {
    symbol: string;
    price: number;
    qty: number;
    /** Epoch ms. */
    time: number;
};

/** A single resting order changing on the book (added, reduced, filled or cancelled). */
export type OrderBookDelta = {
    symbol: string;
    /** Redis stream id ("<ms>-<seq>"), monotonic — used to order/sync the book. */
    seq: string;
    order: {
        orderId: string;
        side: 'long' | 'short';
        price: number;
        remainingQty: number;
        status: string;
    };
};

type RawMessage =
    | ({ type: 'trade' } & Trade)
    | ({ type: 'orderbook' } & OrderBookDelta);

type Listener = (message: RawMessage) => void;

// One shared socket. Symbols are reference-counted so a screen unsubscribing
// doesn't drop a symbol another screen still needs. Trade and order-book
// listeners share the same subscription: the server sends both message
// types for any subscribed symbol.
const counts = new Map<string, number>();
const listeners = new Set<Listener>();
const connectionListeners = new Set<() => void>();

let socket: WebSocket | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let attempt = 0;

function send(op: 'subscribe' | 'unsubscribe', symbols: string[]) {
    if (socket?.readyState === WebSocket.OPEN && symbols.length > 0) {
        socket.send(JSON.stringify({ op, symbols }));
    }
}

function parseMessage(raw: unknown): RawMessage | null {
    const message = raw as {
        type?: string;
        symbol: string;
        price?: unknown;
        qty?: unknown;
        createdAt?: string | number;
        seq?: string;
        order?: { orderId: string; side: string; price: unknown; remainingQty: unknown; status: string };
    };

    if (message.type === 'trade') {
        const price = Number(message.price);
        if (!Number.isFinite(price)) return null;

        const time = new Date(message.createdAt ?? Date.now()).getTime();

        return {
            type: 'trade',
            symbol: message.symbol,
            price,
            qty: Number(message.qty) || 0,
            time: Number.isFinite(time) ? time : Date.now(),
        };
    }

    if (message.type === 'orderbook' && message.order && message.seq) {
        const price = Number(message.order.price);
        if (!Number.isFinite(price)) return null;

        return {
            type: 'orderbook',
            symbol: message.symbol,
            seq: message.seq,
            order: {
                orderId: message.order.orderId,
                side: message.order.side === 'short' ? 'short' : 'long',
                price,
                remainingQty: Number(message.order.remainingQty) || 0,
                status: message.order.status,
            },
        };
    }

    return null;
}

function connect() {
    if (socket || counts.size === 0) return;

    if (timer) clearTimeout(timer);
    timer = null;

    const ws = new WebSocket(WS_URL);
    socket = ws;

    ws.onopen = () => {
        attempt = 0;
        send('subscribe', [...counts.keys()]);
        connectionListeners.forEach((listener) => listener());
    };

    ws.onmessage = (event) => {
        let parsed: unknown;

        try {
            parsed = JSON.parse(String(event.data));
        } catch {
            return;
        }

        const message = parseMessage(parsed);
        if (!message) return;

        listeners.forEach((listener) => listener(message));
    };

    ws.onerror = () => ws.close();

    ws.onclose = () => {
        if (socket === ws) socket = null;

        if (counts.size > 0) {
            timer = setTimeout(connect, Math.min(1000 * 2 ** attempt, 15_000));
            attempt += 1;
        }
    };
}

/** Raw messages (any type) for `symbols`. Returns the unsubscribe function. */
function subscribe(symbols: string[], listener: Listener) {
    listeners.add(listener);

    const added: string[] = [];

    for (const symbol of symbols) {
        const count = (counts.get(symbol) ?? 0) + 1;
        counts.set(symbol, count);
        if (count === 1) added.push(symbol);
    }

    if (socket) send('subscribe', added);
    else connect();

    return () => {
        listeners.delete(listener);

        const removed: string[] = [];

        for (const symbol of symbols) {
            const count = (counts.get(symbol) ?? 0) - 1;

            if (count <= 0) {
                counts.delete(symbol);
                removed.push(symbol);
            } else {
                counts.set(symbol, count);
            }
        }

        send('unsubscribe', removed);

        if (counts.size === 0) {
            if (timer) clearTimeout(timer);
            timer = null;
            socket?.close();
            socket = null;
        }
    };
}

/** Live trades for `symbols`. Returns the unsubscribe function. */
export function subscribeTrades(symbols: string[], listener: (trade: Trade) => void) {
    return subscribe(symbols, (message) => {
        if (message.type === 'trade') listener(message);
    });
}

/** Live order-book deltas for `symbols`. Returns the unsubscribe function. */
export function subscribeOrderBook(symbols: string[], listener: (delta: OrderBookDelta) => void) {
    return subscribe(symbols, (message) => {
        if (message.type === 'orderbook') listener(message);
    });
}

/**
 * Fires after every successful (re)connect, once symbols have been
 * resubscribed. Order-book consumers use this to re-sync from a fresh
 * snapshot, since deltas may have been missed while disconnected.
 */
export function subscribeConnection(listener: () => void) {
    connectionListeners.add(listener);
    return () => connectionListeners.delete(listener);
}
