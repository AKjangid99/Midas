import { WS_URL } from '@/lib/config';

export type Trade = {
    symbol: string;
    price: number;
    qty: number;
    /** Epoch ms. */
    time: number;
};

type Listener = (trade: Trade) => void;

// One shared socket. Symbols are reference-counted so a screen unsubscribing
// doesn't drop a symbol another screen still needs.
const counts = new Map<string, number>();
const listeners = new Set<Listener>();

let socket: WebSocket | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let attempt = 0;

function send(op: 'subscribe' | 'unsubscribe', symbols: string[]) {
    if (socket?.readyState === WebSocket.OPEN && symbols.length > 0) {
        socket.send(JSON.stringify({ op, symbols }));
    }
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
    };

    ws.onmessage = (event) => {
        let message: { type?: string; symbol: string; price: unknown; qty: unknown; createdAt?: string | number };

        try {
            message = JSON.parse(String(event.data));
        } catch {
            return;
        }

        if (message.type !== 'trade') return;

        const price = Number(message.price);
        if (!Number.isFinite(price)) return;

        const time = new Date(message.createdAt ?? Date.now()).getTime();
        const trade: Trade = {
            symbol: message.symbol,
            price,
            qty: Number(message.qty) || 0,
            time: Number.isFinite(time) ? time : Date.now(),
        };

        listeners.forEach((listener) => listener(trade));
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

/** Live trades for `symbols`. Returns the unsubscribe function. */
export function subscribeTrades(symbols: string[], listener: Listener) {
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
