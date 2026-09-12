import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BookLevel } from '@/hooks/use-orderbook';
import { formatPrice, priceDecimals } from '@/lib/format';
import { Colors, FontFamily, Space, Type } from '@/theme/theme';

const LEVELS_PER_SIDE = 4;
const SIZE_DECIMALS = 3;

type Side = 'bid' | 'ask';

type BookPreviewProps = {
    bids: BookLevel[];
    asks: BookLevel[];
    lastPrice: number;
    onViewAll: () => void;
};

/**
 * Compact side-by-side book: best bids on the left, best asks on the right,
 * with the spread underneath. The full ladder opens from "View all".
 */
export default function BookPreview({ bids, asks, lastPrice, onViewAll }: BookPreviewProps) {
    const decimals = priceDecimals(lastPrice);
    const topBids = bids.slice(0, LEVELS_PER_SIDE);
    const topAsks = asks.slice(0, LEVELS_PER_SIDE);

    // Depth bars share one scale so both sides are comparable.
    const largestSize = Math.max(0, ...topBids.map((l) => l.size), ...topAsks.map((l) => l.size));

    const hasBook = topBids.length > 0 || topAsks.length > 0;

    return (
        <View>
            <View style={styles.heading}>
                <Text style={styles.title}>Order book</Text>
                <Pressable onPress={onViewAll} hitSlop={8} accessibilityRole="button">
                    <Text style={styles.viewAll}>View all</Text>
                </Pressable>
            </View>

            {hasBook ? (
                <>
                    <View style={styles.columns}>
                        <BookColumn side="bid" levels={topBids} decimals={decimals} largestSize={largestSize} />
                        <BookColumn side="ask" levels={topAsks} decimals={decimals} largestSize={largestSize} />
                    </View>

                    <Spread bestBid={topBids[0]?.price} bestAsk={topAsks[0]?.price} decimals={decimals} />
                </>
            ) : (
                <Text style={styles.empty}>No resting orders yet.</Text>
            )}
        </View>
    );
}

type BookColumnProps = {
    side: Side;
    levels: BookLevel[];
    decimals: number;
    largestSize: number;
};

function BookColumn({ side, levels, decimals, largestSize }: BookColumnProps) {
    const isBid = side === 'bid';

    return (
        <View style={styles.column}>
            <View style={styles.levelRow}>
                <Text style={styles.columnLabel}>{isBid ? 'Bid' : 'Ask'}</Text>
                <Text style={styles.columnLabel}>Size</Text>
            </View>

            {levels.map((level) => {
                const depthPercent = largestSize > 0 ? (level.size / largestSize) * 100 : 0;

                return (
                    <View key={level.price} style={styles.levelRow}>
                        {/* Bids grow from the spread (right edge), asks from the left edge. */}
                        <View
                            style={[
                                styles.depthBar,
                                isBid ? styles.bidDepth : styles.askDepth,
                                { width: `${depthPercent}%` },
                            ]}
                        />
                        <Text style={[styles.levelText, { color: isBid ? Colors.positive : Colors.negative }]}>
                            {formatPrice(level.price, decimals)}
                        </Text>
                        <Text style={[styles.levelText, styles.sizeText]}>
                            {level.size.toFixed(SIZE_DECIMALS)}
                        </Text>
                    </View>
                );
            })}
        </View>
    );
}

type SpreadProps = {
    bestBid?: number;
    bestAsk?: number;
    decimals: number;
};

function Spread({ bestBid, bestAsk, decimals }: SpreadProps) {
    if (bestBid === undefined || bestAsk === undefined) return null;

    const spread = bestAsk - bestBid;
    const mid = (bestAsk + bestBid) / 2;
    const spreadPercent = mid > 0 ? (spread / mid) * 100 : 0;

    return (
        <View style={styles.spread}>
            <Text style={styles.columnLabel}>Spread</Text>
            <Text style={styles.spreadValue}>
                {formatPrice(spread, decimals)} · {spreadPercent.toFixed(4)}%
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    heading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: Space.sm,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    title: {
        ...Type.bodyMedium,
        color: Colors.textPrimary,
    },

    viewAll: {
        ...Type.smallMedium,
        color: Colors.accent,
    },

    columns: {
        flexDirection: 'row',
        gap: Space.lg,
        paddingTop: Space.sm,
    },

    column: {
        flex: 1,
    },

    columnLabel: {
        ...Type.label,
        fontSize: 9.5,
        color: Colors.textTertiary,
    },

    levelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 2.5,
    },

    depthBar: {
        position: 'absolute',
        top: 1,
        bottom: 1,
        borderRadius: 2,
    },

    bidDepth: {
        right: 0,
        backgroundColor: Colors.positiveSoft,
    },

    askDepth: {
        left: 0,
        backgroundColor: Colors.negativeSoft,
    },

    levelText: {
        fontFamily: FontFamily.mono,
        fontSize: 12,
        fontVariant: ['tabular-nums'],
    },

    sizeText: {
        color: Colors.textSecondary,
    },

    spread: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        paddingTop: Space.sm,
    },

    spreadValue: {
        ...Type.mono,
        fontSize: 10.5,
        color: Colors.textSecondary,
    },

    empty: {
        ...Type.body,
        paddingVertical: Space.lg,
        textAlign: 'center',
        color: Colors.textTertiary,
    },
});
