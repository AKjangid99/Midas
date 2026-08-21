import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
    MockPosition,
    positionNotional,
    positionPnl,
    positionPnlPercent,
} from '@/data/mockPositions';
import { Colors } from '@/theme/theme';

type PositionCardProps = {
    position: MockPosition;
    onClose?: (id: string) => void;
};

function usd(value: number, digits = 2) {
    return `$${value.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    })}`;
}

function Metric({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.metric}>
            <Text style={styles.metricLabel}>{label}</Text>
            <Text style={styles.metricValue}>{value}</Text>
        </View>
    );
}

export default function PositionCard({ position, onClose }: PositionCardProps) {
    const isLong = position.side === 'long';
    const pnl = positionPnl(position);
    const pnlPercent = positionPnlPercent(position);
    const inProfit = pnl >= 0;
    const sign = inProfit ? '+' : '-';

    // How close the mark is to liquidation, as a 0–1 fraction of the distance
    // from entry to the liquidation price. Drives the risk bar.
    const liquidationRange = Math.abs(position.entryPrice - position.liquidationPrice);
    const distanceToLiquidation = Math.abs(position.markPrice - position.liquidationPrice);
    const risk =
        liquidationRange === 0
            ? 0
            : Math.min(1, Math.max(0, 1 - distanceToLiquidation / liquidationRange));

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.identity}>
                    <View
                        style={[
                            styles.sidePill,
                            isLong ? styles.longPill : styles.shortPill,
                        ]}
                    >
                        <Text
                            style={[
                                styles.sideText,
                                isLong ? styles.positive : styles.negative,
                            ]}
                        >
                            {position.side.toUpperCase()}
                        </Text>
                    </View>

                    <Text style={styles.symbol}>{position.symbol}</Text>

                    <View style={styles.leveragePill}>
                        <Text style={styles.leverageText}>{position.leverage}x</Text>
                    </View>
                </View>

                <View style={styles.pnlBlock}>
                    <Text
                        style={[
                            styles.pnl,
                            inProfit ? styles.positive : styles.negative,
                        ]}
                    >
                        {sign}
                        {usd(Math.abs(pnl))}
                    </Text>
                    <Text
                        style={[
                            styles.pnlPercent,
                            inProfit ? styles.positive : styles.negative,
                        ]}
                    >
                        {sign}
                        {Math.abs(pnlPercent).toFixed(2)}%
                    </Text>
                </View>
            </View>

            {/* Metrics */}
            <View style={styles.metricsRow}>
                <Metric label="Size" value={`${position.size} · ${usd(positionNotional(position), 0)}`} />
                <Metric label="Entry" value={usd(position.entryPrice)} />
                <Metric label="Mark" value={usd(position.markPrice)} />
            </View>

            <View style={styles.metricsRow}>
                <Metric label="Liq. Price" value={usd(position.liquidationPrice)} />
                <Metric label="Margin" value={usd(position.margin)} />
                <Metric
                    label="Funding"
                    value={`${position.funding >= 0 ? '+' : '-'}${usd(Math.abs(position.funding))}`}
                />
            </View>

            {/* Liquidation proximity */}
            <View style={styles.riskTrack}>
                <View
                    style={[
                        styles.riskFill,
                        { width: `${Math.round(risk * 100)}%` },
                        risk > 0.66 && styles.riskFillHigh,
                    ]}
                />
            </View>

            {onClose && (
                <Pressable
                    style={({ pressed }) => [
                        styles.closeButton,
                        pressed && styles.closeButtonPressed,
                    ]}
                    onPress={() => onClose(position.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Close ${position.symbol} position`}
                >
                    <Text style={styles.closeText}>Close Position</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 12,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },

    identity: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexShrink: 1,
    },

    sidePill: {
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 6,
    },

    longPill: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },

    shortPill: {
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
    },

    sideText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },

    symbol: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    leveragePill: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: Colors.surfaceElevated,
    },

    leverageText: {
        fontSize: 10,
        fontWeight: '700',
        color: Colors.textSecondary,
    },

    pnlBlock: {
        alignItems: 'flex-end',
    },

    pnl: {
        fontSize: 16,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },

    pnlPercent: {
        marginTop: 2,
        fontSize: 12,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
    },

    positive: {
        color: Colors.positive,
    },

    negative: {
        color: Colors.negative,
    },

    metricsRow: {
        flexDirection: 'row',
        marginTop: 14,
    },

    metric: {
        flex: 1,
    },

    metricLabel: {
        fontSize: 11,
        color: Colors.textTertiary,
    },

    metricValue: {
        marginTop: 4,
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    riskTrack: {
        height: 4,
        marginTop: 16,
        borderRadius: 999,
        overflow: 'hidden',
        backgroundColor: Colors.surfaceElevated,
    },

    riskFill: {
        height: '100%',
        borderRadius: 999,
        backgroundColor: Colors.accent,
    },

    riskFillHigh: {
        backgroundColor: Colors.negative,
    },

    closeButton: {
        marginTop: 14,
        paddingVertical: 11,
        alignItems: 'center',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surfaceElevated,
    },

    closeButtonPressed: {
        opacity: 0.8,
    },

    closeText: {
        fontSize: 13,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
});
