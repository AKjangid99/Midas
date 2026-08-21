import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import Sparkline from '@/components/sparkline';
import { Market, parseChange, tokenColor } from '@/data/markets';
import { buildCandles, parsePrice } from '@/data/mockCandles';
import { Colors } from '@/theme/theme';

const SPARK_WIDTH = 54;
const SPARK_HEIGHT = 28;
const SPARK_POINTS = 24;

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
    const change = parseChange(market.change);
    const isPositive = change >= 0;
    const accent = isPositive ? Colors.positive : Colors.negative;

    // Same deterministic series the chart uses, so the row preview and the
    // trade screen tell the same story.
    const spark = useMemo(
        () =>
            buildCandles(
                market.symbol,
                '1D',
                parsePrice(market.price),
                SPARK_POINTS
            ).map((candle) => candle.close),
        [market.symbol, market.price]
    );

    const handleFavorite = () => {
        if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
        }

        onToggleFavorite(market.symbol);
    };

    // The star and the row body are siblings, not nested Pressables: on web
    // each Pressable with a button role renders a <button>, and nesting those
    // is invalid HTML.
    return (
        <View style={styles.container}>
            <Pressable
                style={({ pressed }) => [styles.body, pressed && styles.pressed]}
                onPress={() => onPress(market.symbol)}
                accessibilityRole="button"
                accessibilityLabel={`Trade ${market.symbol}`}
            >
                {/* Token monogram, tinted per asset */}
                <View
                    style={[styles.avatar, { backgroundColor: `${tokenColor(market.base)}22` }]}
                >
                    <Text style={[styles.avatarText, { color: tokenColor(market.base) }]}>
                        {market.base.slice(0, 3)}
                    </Text>
                </View>

                {/* Market information */}
                <View style={styles.marketInfo}>
                    <View style={styles.symbolRow}>
                        <Text style={styles.symbol} numberOfLines={1}>
                            {market.base}
                            <Text style={styles.quote}>
                                {market.type === 'perp' ? '-PERP' : '/USD'}
                            </Text>
                        </Text>

                        {market.maxLeverage > 1 && (
                            <View style={styles.leverageBadge}>
                                <Text style={styles.leverageText}>{market.maxLeverage}x</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.name} numberOfLines={1}>
                        Vol {market.volume}
                    </Text>
                </View>

                <Sparkline
                    values={spark}
                    color={accent}
                    width={SPARK_WIDTH}
                    height={SPARK_HEIGHT}
                />

                {/* Price */}
                <View style={styles.right}>
                    <Text style={styles.price} numberOfLines={1}>
                        {market.price}
                    </Text>

                    <View
                        style={[
                            styles.changePill,
                            { backgroundColor: isPositive ? '#22C55E1F' : '#EF44441F' },
                        ]}
                    >
                        <Text style={[styles.change, { color: accent }]}>
                            {market.change}
                        </Text>
                    </View>
                </View>
            </Pressable>

            {/* Favorite */}
            <Pressable
                style={styles.starContainer}
                hitSlop={10}
                onPress={handleFavorite}
                accessibilityRole="button"
                accessibilityLabel={
                    market.favorite ? 'Remove from favorites' : 'Add to favorites'
                }
            >
                <Ionicons
                    name={market.favorite ? 'star' : 'star-outline'}
                    size={15}
                    color={market.favorite ? Colors.star : Colors.textTertiary}
                />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 8,
        borderRadius: 14,
        backgroundColor: Colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
        overflow: 'hidden',
    },

    body: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
        paddingLeft: 12,
        paddingRight: 34,
    },

    pressed: {
        backgroundColor: Colors.surfaceElevated,
    },

    avatar: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.3,
    },

    starContainer: {
        position: 'absolute',
        top: 10,
        right: 10,
    },

    marketInfo: {
        flex: 1,
    },

    symbolRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    symbol: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    quote: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.textTertiary,
    },

    leverageBadge: {
        paddingHorizontal: 5,
        paddingVertical: 1,
        borderRadius: 4,
        backgroundColor: Colors.surfaceElevated,
    },

    leverageText: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.3,
        color: Colors.textSecondary,
    },

    name: {
        marginTop: 3,
        fontSize: 11,
        color: Colors.textSecondary,
        fontVariant: ['tabular-nums'],
    },

    right: {
        alignItems: 'flex-end',
        gap: 4,
        minWidth: 92,
    },

    price: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    changePill: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },

    change: {
        fontSize: 12,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },
});
