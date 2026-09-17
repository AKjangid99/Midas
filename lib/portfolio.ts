import { Balance, Position } from '@/lib/types';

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
