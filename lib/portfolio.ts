import { Balance, Position } from '@/lib/types';

export function positionNotional(position: Position) {
    return position.markPrice * position.size;
}

/** Unrealised PnL as a percentage of the margin backing the position. */
export function positionPnlPercent(position: Position) {
    return position.margin > 0 ? (position.unrealisedPnl / position.margin) * 100 : 0;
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

/** How far the mark price is from liquidation, as a percent of the mark. */
export function liquidationDistancePercent(position: Position) {
    return position.markPrice > 0
        ? (Math.abs(position.markPrice - position.liquidationPrice) / position.markPrice) * 100
        : 0;
}
