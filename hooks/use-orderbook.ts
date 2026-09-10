import { useEffect, useRef, useState } from 'react';

import { getDepth } from '@/lib/api';
import { OrderBookDelta, subscribeConnection, subscribeOrderBook } from '@/lib/ws';

export type BookLevel = {
    price: number;
    size: number;
};

type RestingOrder = {
    side: 'long' | 'short';
    price: number;
    remainingQty: number;
};

// Redis stream id ("<ms>-<seq>"), compared numerically part by part.
function compareSeq(a: string, b: string): number {
    const [aMs, aSeq] = a.split('-').map(Number);
    const [bMs, bSeq] = b.split('-').map(Number);
    return aMs !== bMs ? aMs - bMs : (aSeq ?? 0) - (bSeq ?? 0);
}

function aggregate(orders: Map<string, RestingOrder>, side: 'long' | 'short'): BookLevel[] {
    const byPrice = new Map<number, number>();

    for (const order of orders.values()) {
        if (order.side !== side) continue;
        byPrice.set(order.price, (byPrice.get(order.price) ?? 0) + order.remainingQty);
    }

    const levels = [...byPrice.entries()].map(([price, size]) => ({ price, size }));

    // Bids (long) high to low, asks (short) low to high — nearest the spread first.
    levels.sort((a, b) => (side === 'long' ? b.price - a.price : a.price - b.price));

    return levels;
}

/**
 * Order-book snapshot + live delta sync, per the backend's documented
 * protocol:
 *   1. GET /getdepth for a snapshot (orders keyed by id, plus a `seq` cursor).
 *   2. Subscribe over the WS for live `orderbook` deltas, buffering any that
 *      arrive before the snapshot resolves.
 *   3. Drop deltas at or before the snapshot's `seq`; apply newer ones by
 *      upserting the order (or removing it once filled/cancelled) and
 *      re-aggregating per price.
 *   4. Re-fetch the snapshot on symbol change or a socket reconnect, since a
 *      dropped connection may have missed deltas.
 */
export function useOrderBook(symbol: string) {
    const [asks, setAsks] = useState<BookLevel[]>([]);
    const [bids, setBids] = useState<BookLevel[]>([]);
    const [ready, setReady] = useState(false);

    const ordersRef = useRef<Map<string, RestingOrder>>(new Map());
    const seqRef = useRef<string | null>(null);

    useEffect(() => {
        setReady(false);
        setAsks([]);
        setBids([]);
        ordersRef.current = new Map();
        seqRef.current = null;

        if (!symbol) return;

        let cancelled = false;
        let pending: OrderBookDelta[] = [];

        function publish() {
            setAsks(aggregate(ordersRef.current, 'short'));
            setBids(aggregate(ordersRef.current, 'long'));
        }

        function applyDelta(delta: OrderBookDelta) {
            if (seqRef.current !== null && compareSeq(delta.seq, seqRef.current) <= 0) return;

            const { orderId, status, side, price, remainingQty } = delta.order;

            if (status === 'filled' || status === 'cancelled') {
                ordersRef.current.delete(orderId);
            } else {
                ordersRef.current.set(orderId, { side, price, remainingQty });
            }

            publish();
        }

        function loadSnapshot() {
            getDepth(symbol)
                .then((snapshot) => {
                    if (cancelled) return;

                    const orders = new Map<string, RestingOrder>();

                    for (const level of snapshot.asks) {
                        for (const order of level.orders) {
                            orders.set(order.orderId, {
                                side: 'short',
                                price: level.price,
                                remainingQty: order.remainingQty,
                            });
                        }
                    }

                    for (const level of snapshot.bids) {
                        for (const order of level.orders) {
                            orders.set(order.orderId, {
                                side: 'long',
                                price: level.price,
                                remainingQty: order.remainingQty,
                            });
                        }
                    }

                    ordersRef.current = orders;
                    seqRef.current = snapshot.seq;

                    // Replay deltas that raced ahead of this snapshot.
                    const backlog = pending;
                    pending = [];
                    backlog.forEach(applyDelta);

                    publish();
                    setReady(true);
                })
                .catch(() => {
                    // Keep the last good book; a reconnect or the next symbol
                    // change will retry.
                });
        }

        const unsubscribe = subscribeOrderBook([symbol], (delta) => {
            if (delta.symbol !== symbol) return;

            if (seqRef.current === null) {
                pending.push(delta);
                return;
            }

            applyDelta(delta);
        });

        loadSnapshot();

        // A reconnect may have missed deltas: resync from a fresh snapshot.
        const unsubscribeConnection = subscribeConnection(() => {
            seqRef.current = null;
            loadSnapshot();
        });

        return () => {
            cancelled = true;
            unsubscribe();
            unsubscribeConnection();
        };
    }, [symbol]);

    return { asks, bids, ready };
}
