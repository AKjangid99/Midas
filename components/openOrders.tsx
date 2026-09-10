import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Order } from '@/lib/types';
import { Colors, FontFamily } from '@/theme/theme';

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
        fontFamily: FontFamily.semibold,
        fontSize: 16,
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
        fontFamily: FontFamily.semibold,
        fontSize: 12,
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
        fontFamily: FontFamily.semibold,
        fontSize: 14,
    },

    emptyHint: {
        marginTop: 4,
        color: Colors.textTertiary,
        fontFamily: FontFamily.regular,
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
        backgroundColor: Colors.positiveSoft,
    },

    sellPill: {
        backgroundColor: Colors.negativeSoft,
    },

    sideText: {
        fontFamily: FontFamily.semibold,
        fontSize: 10,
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
        fontFamily: FontFamily.semibold,
        fontSize: 15,
    },

    details: {
        marginTop: 6,
        fontFamily: FontFamily.regular,
        fontSize: 12,
        color: Colors.textSecondary,
    },

    right: {
        alignItems: 'flex-end',
    },

    quantity: {
        color: Colors.textPrimary,
        fontFamily: FontFamily.semibold,
        fontSize: 15,
        fontVariant: ['tabular-nums'],
    },

    status: {
        marginTop: 4,
        color: Colors.textTertiary,
        fontFamily: FontFamily.regular,
        fontSize: 10,
        letterSpacing: 0.5,
    },

    cancel: {
        marginTop: 8,
        color: Colors.negative,
        fontFamily: FontFamily.semibold,
        fontSize: 12,
    },
});
