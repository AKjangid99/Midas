import * as Haptics from 'expo-haptics';
import { Star } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import Sparkline from '@/components/sparkline';
import CoinAvatar from '@/components/ui/coinAvatar';
import { formatChange, formatCompact, formatPrice, marketChange } from '@/lib/format';
import { Market } from '@/lib/types';
import { Colors, Space, Type } from '@/theme/theme';

const SPARK_WIDTH = 62;
const SPARK_HEIGHT = 26;
const PRICE_COLUMN_WIDTH = 96;
const STAR_SIZE = 13;

type MarketRowProps = {
    market: Market;
    onToggleFavorite: (symbol: string) => void;
    onPress: (symbol: string) => void;
};

/** One flat market row: coin, symbol + volume, sparkline, price + 24h change. */
export default function MarketRow({ market, onToggleFavorite, onPress }: MarketRowProps) {
    const change = marketChange(market);
    const trendColor = change >= 0 ? Colors.positive : Colors.negative;

    return (
        <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={() => onPress(market.symbol)}
            accessibilityRole="button"
            accessibilityLabel={`Trade ${market.base} perpetual`}
        >
            <CoinAvatar symbol={market.base} />

            <View style={styles.info}>
                <View style={styles.symbolLine}>
                    <Text style={styles.symbol} numberOfLines={1}>
                        {market.base}
                    </Text>

                    <FavoriteButton
                        active={market.favorite}
                        onPress={() => onToggleFavorite(market.symbol)}
                    />
                </View>

                <Text style={styles.volume} numberOfLines={1}>
                    Vol {formatCompact(market.volume)}
                </Text>
            </View>

            <Sparkline
                values={market.sparkline}
                color={trendColor}
                width={SPARK_WIDTH}
                height={SPARK_HEIGHT}
            />

            <View style={styles.priceColumn}>
                <Text style={styles.price} numberOfLines={1}>
                    {formatPrice(market.price)}
                </Text>
                <Text style={[styles.change, { color: trendColor }]}>{formatChange(change)}</Text>
            </View>
        </Pressable>
    );
}

type FavoriteButtonProps = {
    active: boolean;
    onPress: () => void;
};

function FavoriteButton({ active, onPress }: FavoriteButtonProps) {
    const handlePress = () => {
        if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }

        onPress();
    };

    return (
        <Pressable
            onPress={handlePress}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={active ? 'Remove from favourites' : 'Add to favourites'}
        >
            <Star
                size={STAR_SIZE}
                strokeWidth={1.5}
                color={active ? Colors.star : Colors.textTertiary}
                fill={active ? Colors.star : 'transparent'}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.md,
        paddingHorizontal: Space.xl,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    pressed: {
        backgroundColor: Colors.surface,
    },

    info: {
        flex: 1,
        minWidth: 0,
    },

    symbolLine: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    symbol: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    volume: {
        ...Type.small,
        marginTop: 3,
        color: Colors.textTertiary,
    },

    priceColumn: {
        width: PRICE_COLUMN_WIDTH,
        alignItems: 'flex-end',
        gap: 3,
    },

    price: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    change: {
        ...Type.smallMedium,
    },
});
