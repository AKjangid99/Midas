import { Balance, Order, Position } from '@/lib/types';

export function positionNotional(position: Position) {
    return position.markPrice * position.size;
}


export function markToMarket(position: Position, livePrice?: number): Position {
    if (!(livePrice && livePrice > 0)) return position;

    const direction = position.side === 'long' ? 1 : -1;

    return {
        ...position,
        markPrice: livePrice,
        unrealisedPnl: (livePrice - position.entryPrice) * position.size * direction,
    };
}

export function positionPnlPercent(position: Position): number | undefined {
    return position.margin ? (position.unrealisedPnl / position.margin) * 100 : undefined;
}

/** Single source of truth for the Positions summary and the Account screen. */
export function accountSummary(balance: Balance, positions: Position[]) {
    const unrealised = positions.reduce((sum, p) => sum + p.unrealisedPnl, 0);
    const notional = positions.reduce((sum, p) => sum + positionNotional(p), 0);

    return {
        equity: balance.available + balance.locked + unrealised,
        unrealised,
        notional,
        marginUsed: balance.locked,
        freeMargin: balance.available,
    };
}


export function liquidationDistancePercent(position: Position): number | undefined {
    if (!position.liquidationPrice || position.markPrice <= 0) return undefined;

    return (Math.abs(position.markPrice - position.liquidationPrice) / position.markPrice) * 100;
}

export type OrderOutcome = {
    filledQuantity: number;
    averagePrice?: number;
};

export function summarizeFills(fills: { price: number; quantity: number }[]): OrderOutcome {
    const filledQuantity = fills.reduce((sum, fill) => sum + fill.quantity, 0);
    const notional = fills.reduce((sum, fill) => sum + fill.price * fill.quantity, 0);

    return {
        filledQuantity,
        averagePrice: filledQuantity > 0 ? notional / filledQuantity : undefined,
    };
}

const RESTING_STATUSES: Order['status'][] = ['open', 'partiallyFilled'];

export function findNewlyFilled(previousStatus: Map<string, Order['status']>, orders: Order[]): Order[] {
    return orders.filter((order) => {
        const before = previousStatus.get(order.id);
        if (!before || !RESTING_STATUSES.includes(before) || before === order.status) return false;

        return order.status === 'filled' || order.status === 'partiallyFilled';
    });
}
