import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import Sparkline from '@/components/sparkline';
import CoinAvatar from '@/components/ui/coinAvatar';
import { formatChange, formatCompact, marketChange, usdPrice } from '@/lib/format';
import { Market } from '@/lib/types';
import { Colors, FontFamily } from '@/theme/theme';

const SPARK_WIDTH = 54;
const SPARK_HEIGHT = 28;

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
    const change = marketChange(market);
    const isPositive = change >= 0;
    const accent = isPositive ? Colors.positive : Colors.negative;


    const handleFavorite = () => {
        if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
        }

        onToggleFavorite(market.symbol);
    };


    return (
        <View style={styles.container}>
            <Pressable
                style={({ pressed }) => [styles.body, pressed && styles.pressed]}
                onPress={() => onPress(market.symbol)}
                accessibilityRole="button"
                accessibilityLabel={`Trade ${market.symbol}`}
            >
                <CoinAvatar symbol={market.base} />


                <View style={styles.marketInfo}>
                    <View style={styles.symbolRow}>
                        <Text style={styles.symbol} numberOfLines={1}>
                            {market.base}
                            <Text style={styles.quote}>/{market.quote}</Text>
                        </Text>
                    </View>

                    <Text style={styles.name} numberOfLines={1}>
                        Vol {formatCompact(market.volume)}
                    </Text>
                </View>

                <Sparkline
                    values={market.sparkline}
                    color={accent}
                    width={SPARK_WIDTH}
                    height={SPARK_HEIGHT}
                />

                {/* Price */}
                <View style={styles.right}>
                    <Text style={styles.price} numberOfLines={1}>
                        {usdPrice(market.price)}
                    </Text>

                    <View
                        style={[
                            styles.changePill,
                            { backgroundColor: isPositive ? Colors.positiveSoft : Colors.negativeSoft },
                        ]}
                    >
                        <Text style={[styles.change, { color: accent }]}>
                            {formatChange(change)}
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
        fontFamily: FontFamily.semibold,
        fontSize: 15,
        color: Colors.textPrimary,
    },

    quote: {
        fontFamily: FontFamily.semibold,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    name: {
        marginTop: 3,
        fontFamily: FontFamily.regular,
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
        fontFamily: FontFamily.semibold,
        fontSize: 15,
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    changePill: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },

    change: {
        fontFamily: FontFamily.semibold,
        fontSize: 12,
        fontVariant: ['tabular-nums'],
    },
});
