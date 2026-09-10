import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BookLevel } from '@/hooks/use-orderbook';
import { formatPrice, priceDecimals, usdPrice } from '@/lib/format';
import { Colors, FontFamily } from '@/theme/theme';

import BottomSheet from './bottomSheet';

type OrderBookProps = {
    symbol: string;
    /** Live market price — the ladder's centered "last price" row. */
    lastPrice: number;
    isPositive: boolean;
    asks: BookLevel[];
    bids: BookLevel[];
    visible: boolean;
    onClose: () => void;
};

// Levels farthest from the spread carry the least signal; keep the ladder
// to a manageable, screen-sized depth (the backend caps at 10 per side too).
const MAX_ROWS = 12;

type Row = BookLevel & { cumulative: number };

function withCumulative(levels: BookLevel[]): Row[] {
    let running = 0;

    return levels.slice(0, MAX_ROWS).map((level) => {
        running += level.size;
        return { ...level, cumulative: running };
    });
}

function BookRow({
    row,
    side,
    decimals,
    maxCumulative,
}: {
    row: Row;
    side: 'ask' | 'bid';
    decimals: number;
    maxCumulative: number;
}) {
    const total = row.price * row.cumulative;
    const depth = maxCumulative > 0 ? (row.cumulative / maxCumulative) * 100 : 0;

    return (
        <View style={styles.row}>
            <View
                style={[
                    styles.depthBar,
                    side === 'ask' ? styles.askDepth : styles.bidDepth,
                    { width: `${depth}%` },
                ]}
            />

            <Text style={[styles.cell, styles.priceCell, side === 'ask' ? styles.askPrice : styles.bidPrice]}>
                {formatPrice(row.price, decimals)}
            </Text>

            <Text style={[styles.cell, styles.numericCell]}>{row.size.toFixed(4)}</Text>

            <Text style={[styles.cell, styles.numericCell, styles.muted]}>
                {total >= 1000 ? `${(total / 1000).toFixed(1)}k` : total.toFixed(1)}
            </Text>
        </View>
    );
}

export default function OrderBook({
    symbol,
    lastPrice,
    isPositive,
    asks,
    bids,
    visible,
    onClose,
}: OrderBookProps) {
    const decimals = priceDecimals(lastPrice);

    // Asks read top-to-bottom toward the spread: farthest first, so reverse
    // the ascending-sorted list (nearest the spread is index 0).
    const askRows = useMemo(() => [...withCumulative(asks)].reverse(), [asks]);
    const bidRows = useMemo(() => withCumulative(bids), [bids]);

    const maxCumulative = Math.max(
        askRows[askRows.length - 1]?.cumulative ?? 0,
        bidRows[bidRows.length - 1]?.cumulative ?? 0
    );

    return (
        <BottomSheet title="Order Book" visible={visible} onClose={onClose}>
            <Text style={styles.subtitle}>{symbol}</Text>

            <View style={styles.header}>
                <Text style={[styles.headerText, styles.priceCell]}>Price</Text>
                <Text style={[styles.headerText, styles.numericCell]}>Amount</Text>
                <Text style={[styles.headerText, styles.numericCell]}>Total</Text>
            </View>

            {askRows.length === 0 && bidRows.length === 0 ? (
                <Text style={styles.empty}>No resting orders yet.</Text>
            ) : (
                <>
                    {askRows.map((row) => (
                        <BookRow key={row.price} row={row} side="ask" decimals={decimals} maxCumulative={maxCumulative} />
                    ))}

                    <View style={styles.lastPrice}>
                        <Text style={[styles.lastPriceValue, isPositive ? styles.up : styles.down]}>
                            {isPositive ? '↑' : '↓'} {formatPrice(lastPrice, decimals)}
                        </Text>
                        <Text style={styles.lastPriceUsd}>{usdPrice(lastPrice)}</Text>
                    </View>

                    {bidRows.map((row) => (
                        <BookRow key={row.price} row={row} side="bid" decimals={decimals} maxCumulative={maxCumulative} />
                    ))}
                </>
            )}
        </BottomSheet>
    );
}

const styles = StyleSheet.create({
    subtitle: {
        color: Colors.textSecondary,
        fontFamily: FontFamily.semibold,
        fontSize: 13,
        marginBottom: 14,
    },

    header: {
        flexDirection: 'row',
        marginBottom: 6,
    },

    headerText: {
        fontFamily: FontFamily.regular,
        fontSize: 11,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
    },

    empty: {
        paddingVertical: 24,
        textAlign: 'center',
        color: Colors.textTertiary,
        fontFamily: FontFamily.regular,
        fontSize: 13,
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
        backgroundColor: Colors.negativeSoft,
    },

    bidDepth: {
        backgroundColor: Colors.positiveSoft,
    },

    cell: {
        fontFamily: FontFamily.regular,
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
        fontFamily: FontFamily.medium,
    },

    bidPrice: {
        color: Colors.positive,
        fontFamily: FontFamily.medium,
    },

    lastPrice: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
        paddingVertical: 12,
        marginVertical: 4,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.border,
    },

    lastPriceValue: {
        fontFamily: FontFamily.semibold,
        fontSize: 20,
        fontVariant: ['tabular-nums'],
    },

    lastPriceUsd: {
        color: Colors.textTertiary,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    up: {
        color: Colors.positive,
    },

    down: {
        color: Colors.negative,
    },
});
