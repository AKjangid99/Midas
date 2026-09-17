import { StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import CoinAvatar from '@/components/ui/coinAvatar';
import { baseAsset, formatPrice, perpLabel, usd } from '@/lib/format';
import { liquidationDistancePercent, positionPnlPercent } from '@/lib/portfolio';
import { Position } from '@/lib/types';
import { Colors, Radius, Space, Type } from '@/theme/theme';

// A position this far (or further) from liquidation shows a full safety bar.
const SAFE_DISTANCE_PERCENT = 33;
// Closer than this, the bar turns red.
const DANGER_DISTANCE_PERCENT = 10;

type PositionCardProps = {
    position: Position;
    onClose?: (position: Position) => void;
};

export default function PositionCard({ position, onClose }: PositionCardProps) {
    const base = baseAsset(position.symbol);
    const isLong = position.side === 'long';

    const pnl = position.unrealisedPnl;
    const inProfit = pnl >= 0;
    const pnlColor = inProfit ? Colors.positive : Colors.negative;
    const sign = inProfit ? '+' : '−';

    const roePercent = positionPnlPercent(position);
    const liquidationDistance = liquidationDistancePercent(position);

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <CoinAvatar symbol={base} size={30} />

                <View style={styles.identity}>
                    <Text style={styles.symbol}>{perpLabel(position.symbol)}</Text>
                    <Text style={styles.details}>
                        <Text style={{ color: isLong ? Colors.positive : Colors.negative }}>
                            {position.side}
                        </Text>
                        {' · '}
                        {position.size} {base}
                    </Text>
                </View>

                <View style={styles.pnlBlock}>
                    <Text style={[styles.pnl, { color: pnlColor }]}>
                        {sign}
                        {usd(Math.abs(pnl))}
                    </Text>
                    {roePercent !== undefined && (
                        <Text style={[styles.roe, { color: pnlColor }]}>
                            {sign}
                            {Math.abs(roePercent).toFixed(2)}% ROE
                        </Text>
                    )}
                </View>
            </View>

            {position.liquidationPrice !== undefined && liquidationDistance !== undefined && (
                <LiquidationBar
                    liquidationPrice={position.liquidationPrice}
                    distancePercent={liquidationDistance}
                />
            )}

            {onClose && (
                <Button
                    title="Close position"
                    variant="ghost"
                    height={36}
                    onPress={() => onClose(position)}
                    style={styles.closeButton}
                />
            )}
        </Card>
    );
}

type LiquidationBarProps = {
    liquidationPrice: number;
    distancePercent: number;
};

function LiquidationBar({ liquidationPrice, distancePercent }: LiquidationBarProps) {
    const fill = Math.min(distancePercent / SAFE_DISTANCE_PERCENT, 1);
    const danger = distancePercent < DANGER_DISTANCE_PERCENT;

    return (
        <View style={styles.liqRow}>
            <View style={styles.liqTrack}>
                <View
                    style={[
                        styles.liqFill,
                        { width: `${fill * 100}%` },
                        danger && styles.liqFillDanger,
                    ]}
                />
            </View>
            <Text style={styles.liqLabel}>
                Liq. {formatPrice(liquidationPrice)} · {distancePercent.toFixed(1)}% away
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: Space.lg,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm + 2,
    },

    identity: {
        flex: 1,
    },

    symbol: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    details: {
        ...Type.label,
        marginTop: 3,
        color: Colors.textTertiary,
    },

    pnlBlock: {
        alignItems: 'flex-end',
    },

    pnl: {
        ...Type.bodyLg,
        fontSize: 16,
    },

    roe: {
        ...Type.small,
        marginTop: 2,
    },

    liqRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm + 2,
        marginTop: Space.lg,
    },

    liqTrack: {
        flex: 1,
        height: 3,
        borderRadius: Radius.full,
        overflow: 'hidden',
        backgroundColor: Colors.surface3,
    },

    liqFill: {
        height: '100%',
        borderRadius: Radius.full,
        backgroundColor: Colors.accent,
    },

    liqFillDanger: {
        backgroundColor: Colors.negative,
    },

    liqLabel: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    closeButton: {
        marginTop: Space.lg,
    },
});
