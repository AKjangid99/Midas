import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/theme/theme';

type Level = {
    price: number;
    quantity: number;
};

// Asks are listed best-price-last so the book reads outward from the spread.
const asks: Level[] = [
    { price: 105270, quantity: 0.44 },
    { price: 105260, quantity: 1.97 },
    { price: 105250, quantity: 1.25 },
    { price: 105240, quantity: 0.82 },
    { price: 105230, quantity: 2.1 },
];

const bids: Level[] = [
    { price: 105220, quantity: 1.42 },
    { price: 105210, quantity: 0.63 },
    { price: 105200, quantity: 3.21 },
    { price: 105190, quantity: 0.88 },
    { price: 105180, quantity: 2.34 },
];

const maxQuantity = Math.max(
    ...[...asks, ...bids].map((level) => level.quantity)
);

// Best ask is the last row of the asks list, best bid the first row of the bids.
const spread = asks[asks.length - 1].price - bids[0].price;
const spreadPercent = (spread / bids[0].price) * 100;

const formatPrice = (price: number) =>
    price.toLocaleString('en-US', { minimumFractionDigits: 2 });

function BookRow({ level, side }: { level: Level; side: 'ask' | 'bid' }) {
    const total = level.price * level.quantity;

    return (
        <View style={styles.row}>
            {/* Depth bar sits behind the numbers */}
            <View
                style={[
                    styles.depthBar,
                    side === 'ask' ? styles.askDepth : styles.bidDepth,
                    { width: `${(level.quantity / maxQuantity) * 100}%` },
                ]}
            />

            <Text
                style={[
                    styles.cell,
                    styles.priceCell,
                    side === 'ask' ? styles.askPrice : styles.bidPrice,
                ]}
            >
                {formatPrice(level.price)}
            </Text>

            <Text style={[styles.cell, styles.numericCell]}>
                {level.quantity.toFixed(2)}
            </Text>

            <Text style={[styles.cell, styles.numericCell, styles.muted]}>
                {(total / 1000).toFixed(1)}k
            </Text>
        </View>
    );
}

export default function OrderBook() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Order Book</Text>

            <View style={styles.header}>
                <Text style={[styles.headerText, styles.priceCell]}>Price</Text>
                <Text style={[styles.headerText, styles.numericCell]}>Size</Text>
                <Text style={[styles.headerText, styles.numericCell]}>Total</Text>
            </View>

            {asks.map((level) => (
                <BookRow key={level.price} level={level} side="ask" />
            ))}

            <View style={styles.spread}>
                <Text style={styles.spreadValue}>{formatPrice(spread)}</Text>
                <Text style={styles.spreadLabel}>
                    Spread · {spreadPercent.toFixed(3)}%
                </Text>
            </View>

            {bids.map((level) => (
                <BookRow key={level.price} level={level} side="bid" />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
        padding: 16,
        borderRadius: 16,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    title: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 14,
    },

    header: {
        flexDirection: 'row',
        marginBottom: 6,
    },

    headerText: {
        fontSize: 11,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 5,
        overflow: 'hidden',
        borderRadius: 4,
    },

    depthBar: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        borderRadius: 4,
    },

    askDepth: {
        backgroundColor: 'rgba(239, 68, 68, 0.12)',
    },

    bidDepth: {
        backgroundColor: 'rgba(34, 197, 94, 0.12)',
    },

    cell: {
        fontSize: 13,
        fontVariant: ['tabular-nums'],
    },

    priceCell: {
        flex: 1.3,
        textAlign: 'left',
    },

    numericCell: {
        flex: 1,
        textAlign: 'right',
        color: Colors.textPrimary,
    },

    muted: {
        color: Colors.textSecondary,
    },

    askPrice: {
        color: Colors.negative,
        fontWeight: '600',
    },

    bidPrice: {
        color: Colors.positive,
        fontWeight: '600',
    },

    spread: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
        paddingVertical: 10,
        marginVertical: 6,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.border,
    },

    spreadValue: {
        color: Colors.textPrimary,
        fontSize: 15,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },

    spreadLabel: {
        color: Colors.textTertiary,
        fontSize: 12,
    },
});
