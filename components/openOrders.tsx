import { Pressable, StyleSheet, Text, View } from 'react-native';

import CoinAvatar from '@/components/ui/coinAvatar';
import EmptyState from '@/components/ui/emptyState';
import { baseAsset, formatPrice, perpLabel } from '@/lib/format';
import { Order } from '@/lib/types';
import { Colors, Radius, Space, Type } from '@/theme/theme';

type OpenOrdersProps = {
    orders: Order[];
    onCancel?: (order: Order) => void;
};

export default function OpenOrders({ orders, onCancel }: OpenOrdersProps) {
    if (orders.length === 0) {
        return <EmptyState title="No open orders" hint="Orders you place will appear here." />;
    }

    return (
        <View>
            {orders.map((order) => (
                <OrderRow key={order.id} order={order} onCancel={onCancel} />
            ))}
        </View>
    );
}

type OrderRowProps = {
    order: Order;
    onCancel?: (order: Order) => void;
};


export function OrderRow({ order, onCancel }: OrderRowProps) {
    const base = baseAsset(order.symbol);
    const isLong = order.side === 'buy';
    // Only resting orders with a price can be cancelled by the backend.
    const cancellable = onCancel !== undefined && order.price !== undefined;
    const partlyFilled = order.filledQuantity > 0 && order.filledQuantity < order.quantity;

    return (
        <View style={styles.row}>
            <CoinAvatar symbol={base} size={30} />

            <View style={styles.info}>
                <Text style={styles.symbol}>{perpLabel(order.symbol)}</Text>
                <Text style={styles.meta}>
                    <Text style={{ color: isLong ? Colors.positive : Colors.negative }}>
                        {isLong ? 'Long' : 'Short'}
                    </Text>
                    {' · '}
                    {order.orderType}
                    {order.price !== undefined && ` @ ${formatPrice(order.price)}`}
                </Text>
            </View>

            <View style={styles.right}>
                <Text style={styles.quantity}>
                    {partlyFilled && `${order.filledQuantity} / `}
                    {order.quantity} {base}
                </Text>

                {cancellable ? (
                    <Pressable
                        style={({ pressed }) => [styles.cancel, pressed && styles.cancelPressed]}
                        onPress={() => onCancel(order)}
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel={`Cancel ${perpLabel(order.symbol)} order`}
                    >
                        <Text style={styles.cancelText}>Cancel</Text>
                    </Pressable>
                ) : (
                    <Text style={styles.status}>{order.status}</Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    info: {
        flex: 1,
    },

    symbol: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    meta: {
        ...Type.small,
        marginTop: 3,
        color: Colors.textTertiary,
        textTransform: 'capitalize',
    },

    right: {
        alignItems: 'flex-end',
        gap: Space.xs + 2,
    },

    quantity: {
        ...Type.bodyMedium,
        color: Colors.textPrimary,
    },

    cancel: {
        paddingHorizontal: Space.sm + 2,
        paddingVertical: 3,
        borderRadius: Radius.sm - 2,
        borderWidth: 1,
        borderColor: Colors.borderStrong,
    },

    cancelPressed: {
        backgroundColor: Colors.surface3,
    },

    cancelText: {
        ...Type.caption,
        color: Colors.textSecondary,
    },

    status: {
        ...Type.label,
        color: Colors.textTertiary,
    },
});
