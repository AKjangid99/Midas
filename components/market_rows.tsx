import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Market } from '@/data/markets';
import { Colors } from '@/theme/theme';

type MarketRowProps = {
    market: Market;
    onToggleFavorite: (symbol: string) => void;
    onPress: (symbol: string) => void;
};

export default function MarketRow({
    market,
    onToggleFavorite,
    onPress,
}: MarketRowProps) {
    const isPositive = market.change.startsWith('+');

    // The star and the row body are siblings, not nested Pressables: on web
    // each Pressable with a button role renders a <button>, and nesting those
    // is invalid HTML.
    return (
        <View style={styles.container}>
            {/* Favorite */}
            <Pressable
                style={styles.starContainer}
                hitSlop={8}
                onPress={() => onToggleFavorite(market.symbol)}
                accessibilityRole="button"
                accessibilityLabel={
                    market.favorite ? 'Remove from favorites' : 'Add to favorites'
                }
            >
                <Text
                    style={[styles.star, !market.favorite && styles.starInactive]}
                >
                    {market.favorite ? '★' : '☆'}
                </Text>
            </Pressable>

            <Pressable
                style={({ pressed }) => [styles.body, pressed && styles.pressed]}
                onPress={() => onPress(market.symbol)}
                accessibilityRole="button"
                accessibilityLabel={`Trade ${market.symbol}`}
            >
                {/* Market information */}
                <View style={styles.marketInfo}>
                    <View style={styles.symbolRow}>
                        <Text style={styles.symbol}>{market.symbol}</Text>

                        <View style={styles.typeBadge}>
                            <Text style={styles.typeText}>
                                {market.type.toUpperCase()}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.name}>
                        {market.name} · Vol {market.volume}
                    </Text>
                </View>

                {/* Price */}
                <View style={styles.right}>
                    <Text style={styles.price}>{market.price}</Text>

                    <Text
                        style={[
                            styles.change,
                            isPositive ? styles.positive : styles.negative,
                        ]}
                    >
                        {market.change}
                    </Text>
                </View>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    body: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 8,
    },

    pressed: {
        backgroundColor: Colors.surface,
    },

    starContainer: {
        marginRight: 10,
        padding: 4,
    },

    star: {
        fontSize: 20,
        color: Colors.star,
    },

    starInactive: {
        color: Colors.textTertiary,
    },

    marketInfo: {
        flex: 1,
    },

    symbolRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    symbol: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    typeBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 5,
        backgroundColor: Colors.surfaceElevated,
    },

    typeText: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 0.5,
        color: Colors.textSecondary,
    },

    name: {
        marginTop: 4,
        fontSize: 12,
        color: Colors.textSecondary,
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

    change: {
        marginTop: 4,
        fontSize: 13,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
    },

    positive: {
        color: Colors.positive,
    },

    negative: {
        color: Colors.negative,
    },
});
