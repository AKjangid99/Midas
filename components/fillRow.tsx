import { StyleSheet, Text, View } from 'react-native';

import { MockFill } from '@/data/mockPositions';
import { Colors } from '@/theme/theme';

type FillRowProps = {
    fill: MockFill;
};

function formatTime(timestamp: string) {
    const date = new Date(timestamp);

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function FillRow({ fill }: FillRowProps) {
    const isBuy = fill.side === 'buy';
    const value = fill.price * fill.quantity;

    return (
        <View style={styles.container}>
            <View style={styles.left}>
                <View style={styles.headingRow}>
                    <View
                        style={[
                            styles.sidePill,
                            isBuy ? styles.buyPill : styles.sellPill,
                        ]}
                    >
                        <Text
                            style={[
                                styles.sideText,
                                isBuy ? styles.positive : styles.negative,
                            ]}
                        >
                            {isBuy ? 'BUY' : 'SELL'}
                        </Text>
                    </View>

                    <Text style={styles.symbol}>{fill.symbol}</Text>

                    <View style={styles.rolePill}>
                        <Text style={styles.roleText}>
                            {fill.role.toUpperCase()}
                        </Text>
                    </View>
                </View>

                <Text style={styles.meta}>
                    {formatTime(fill.timestamp)} · Fee $
                    {fill.fee.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}
                </Text>
            </View>

            <View style={styles.right}>
                <Text style={styles.price}>
                    $
                    {fill.price.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}
                </Text>
                <Text style={styles.meta}>
                    {fill.quantity} · $
                    {value.toLocaleString('en-US', {
                        maximumFractionDigits: 0,
                    })}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    left: {
        flexShrink: 1,
    },

    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    sidePill: {
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 6,
    },

    buyPill: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },

    sellPill: {
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
    },

    sideText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },

    positive: {
        color: Colors.positive,
    },

    negative: {
        color: Colors.negative,
    },

    symbol: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textPrimary,
    },

    rolePill: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: Colors.surfaceElevated,
    },

    roleText: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 0.5,
        color: Colors.textTertiary,
    },

    right: {
        alignItems: 'flex-end',
    },

    price: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    meta: {
        marginTop: 6,
        fontSize: 12,
        color: Colors.textSecondary,
        fontVariant: ['tabular-nums'],
    },
});
