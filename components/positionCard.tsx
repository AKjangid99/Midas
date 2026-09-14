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

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <CoinAvatar symbol={base} size={30} />

                <View style={styles.identity}>
                    <Text style={styles.symbol}>{perpLabel(position.symbol)}</Text>
                    <Text style={[styles.side, { color: isLong ? Colors.positive : Colors.negative }]}>
                        {position.side}
                    </Text>
                </View>

                <View style={styles.pnlBlock}>
                    <Text style={[styles.pnl, { color: pnlColor }]}>
                        {sign}
                        {usd(Math.abs(pnl))}
                    </Text>
                    <Text style={[styles.roe, { color: pnlColor }]}>
                        {sign}
                        {Math.abs(positionPnlPercent(position)).toFixed(2)}% ROE
                    </Text>
                </View>
            </View>

            <View style={styles.metrics}>
                <Metric label="Size" value={`${position.size} ${base}`} />
                <Metric label="Entry" value={formatPrice(position.entryPrice)} />
                <Metric label="Mark" value={formatPrice(position.markPrice)} />
                <Metric label="Liq." value={formatPrice(position.liquidationPrice)} highlight />
            </View>

            <LiquidationBar distancePercent={liquidationDistancePercent(position)} />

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

type MetricProps = {
    label: string;
    value: string;
    /** Draws the value in the accent colour (used for the liquidation price). */
    highlight?: boolean;
};

function Metric({ label, value, highlight = false }: MetricProps) {
    return (
        <View style={styles.metric}>
            <Text style={styles.metricLabel}>{label}</Text>
            <Text
                style={[styles.metricValue, highlight && styles.metricHighlight]}
                numberOfLines={1}
                adjustsFontSizeToFit
            >
                {value}
            </Text>
        </View>
    );
}

function LiquidationBar({ distancePercent }: { distancePercent: number }) {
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
            <Text style={styles.liqLabel}>{distancePercent.toFixed(1)}% to liq.</Text>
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

    side: {
        ...Type.label,
        marginTop: 3,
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

    metrics: {
        flexDirection: 'row',
        gap: Space.sm,
        marginTop: Space.lg,
    },

    metric: {
        flex: 1,
    },

    metricLabel: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    metricValue: {
        ...Type.body,
        fontSize: 13,
        marginTop: Space.xs + 1,
        color: Colors.textPrimary,
    },

    metricHighlight: {
        color: Colors.accent,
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
