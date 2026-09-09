import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Order } from '@/lib/types';
import { Colors } from '@/theme/theme';

type OpenOrdersProps = {
    orders: Order[];
    onCancel?: (order: Order) => void;
};

export default function OpenOrders({ orders, onCancel }: OpenOrdersProps) {
    return (
        <View style={styles.container}>
            <View style={styles.titleRow}>
                <Text style={styles.title}>Open Orders</Text>

                {orders.length > 0 && (
                    <View style={styles.countPill}>
                        <Text style={styles.countText}>{orders.length}</Text>
                    </View>
                )}
            </View>

            {orders.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.empty}>No open orders</Text>
                    <Text style={styles.emptyHint}>
                        Orders you place will appear here.
                    </Text>
                </View>
            ) : (
                orders.map((order) => {
                    const isBuy = order.side === 'buy';

                    return (
                        <View key={order.id} style={styles.order}>
                            {/* Left */}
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
                                                isBuy ? styles.buyText : styles.sellText,
                                            ]}
                                        >
                                            {order.side.toUpperCase()}
                                        </Text>
                                    </View>

                                    <Text style={styles.symbol}>{order.symbol}</Text>
                                </View>

                                <Text style={styles.details}>
                                    {order.orderType.toUpperCase()} ·{' '}
                                    {order.price !== undefined
                                        ? `$${order.price.toLocaleString('en-US')}`
                                        : 'Market price'}
                                </Text>
                            </View>

                            {/* Right */}
                            <View style={styles.right}>
                                <Text style={styles.quantity}>{order.quantity}</Text>
                                <Text style={styles.status}>
                                    {order.status.toUpperCase()}
                                </Text>

                                {onCancel && order.price !== undefined && (
                                    <Pressable
                                        onPress={() => onCancel(order)}
                                        hitSlop={8}
                                        accessibilityRole="button"
                                    >
                                        <Text style={styles.cancel}>Cancel</Text>
                                    </Pressable>
                                )}
                            </View>
                        </View>
                    );
                })
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
    },

    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },

    title: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    countPill: {
        minWidth: 22,
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 999,
        alignItems: 'center',
        backgroundColor: Colors.surfaceElevated,
    },

    countText: {
        color: Colors.textSecondary,
        fontSize: 12,
        fontWeight: '700',
    },

    emptyState: {
        padding: 24,
        alignItems: 'center',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    empty: {
        color: Colors.textSecondary,
        fontSize: 14,
        fontWeight: '600',
    },

    emptyHint: {
        marginTop: 4,
        color: Colors.textTertiary,
        fontSize: 12,
    },

    order: {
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

    buyText: {
        color: Colors.positive,
    },

    sellText: {
        color: Colors.negative,
    },

    symbol: {
        color: Colors.textPrimary,
        fontSize: 15,
        fontWeight: '600',
    },

    details: {
        marginTop: 6,
        fontSize: 12,
        color: Colors.textSecondary,
    },

    right: {
        alignItems: 'flex-end',
    },

    quantity: {
        color: Colors.textPrimary,
        fontSize: 15,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
    },

    status: {
        marginTop: 4,
        color: Colors.textTertiary,
        fontSize: 10,
        letterSpacing: 0.5,
    },

    cancel: {
        marginTop: 8,
        color: Colors.negative,
        fontSize: 12,
        fontWeight: '600',
    },
});
