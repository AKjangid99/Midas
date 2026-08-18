import { Colors } from '@/theme/theme';
import { StyleSheet, Text, View } from 'react-native';

const asks = [
    { price: '105,250', quantity: '1.25' },
    { price: '105,240', quantity: '0.82' },
    { price: '105,230', quantity: '2.10' },
];

const bids = [
    { price: '105,220', quantity: '1.42' },
    { price: '105,210', quantity: '0.63' },
    { price: '105,200', quantity: '3.21' },
];

export default function OrderBook() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Order Book</Text>

            {/* Column headers */}
            <View style={styles.header}>
                <Text style={styles.headerText}>Price</Text>
                <Text style={styles.headerText}>Quantity</Text>
            </View>

            {/* Asks */}
            <View>
                {asks.map((order) => (
                    <View style={styles.row} key={order.price}>
                        <Text style={styles.askPrice}>{order.price}</Text>

                        <Text style={styles.quantity}>
                            {order.quantity}
                        </Text>
                    </View>
                ))}
            </View>

            {/* Spread */}
            <View style={styles.spread}>
                <Text style={styles.spreadText}>Spread</Text>
            </View>

            {/* Bids */}
            <View>
                {bids.map((order) => (
                    <View style={styles.row} key={order.price}>
                        <Text style={styles.bidPrice}>{order.price}</Text>

                        <Text style={styles.quantity}>
                            {order.quantity}
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
    },

    title: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 12,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },

    headerText: {
        fontSize: 13,
        color: Colors.textSecondary,
    },

    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
    },

    askPrice: {
        color: Colors.negative,
    },

    bidPrice: {
        color: Colors.positive,
    },

    quantity: {
        color: Colors.textPrimary,
    },

    spread: {
        alignItems: 'center',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.border,
    },

    spreadText: {
        color: Colors.textTertiary,
        fontSize: 12,
    },
});