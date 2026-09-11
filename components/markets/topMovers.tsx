import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import Sparkline from '@/components/sparkline';
import CoinAvatar from '@/components/ui/coinAvatar';
import { formatChange, formatPrice, marketChange } from '@/lib/format';
import { Market } from '@/lib/types';
import { Colors, Radius, Space, Type } from '@/theme/theme';

const CARD_WIDTH = 132;
const CARD_PADDING = Space.md;
const SPARK_HEIGHT = 30;

type TopMoversProps = {
    markets: Market[];
    onPress: (symbol: string) => void;
};

/** Horizontal strip of the markets that moved the most in 24h. */
export default function TopMovers({ markets, onPress }: TopMoversProps) {
    if (markets.length === 0) return null;

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.strip}
        >
            {markets.map((market) => (
                <MoverCard key={market.symbol} market={market} onPress={onPress} />
            ))}
        </ScrollView>
    );
}

type MoverCardProps = {
    market: Market;
    onPress: (symbol: string) => void;
};

function MoverCard({ market, onPress }: MoverCardProps) {
    const change = marketChange(market);
    const trendColor = change >= 0 ? Colors.positive : Colors.negative;

    return (
        <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => onPress(market.symbol)}
            accessibilityRole="button"
            accessibilityLabel={`${market.base} ${formatChange(change)}, trade`}
        >
            <View style={styles.cardHeader}>
                <CoinAvatar symbol={market.base} size={24} />
                <Text style={styles.symbol}>{market.base}</Text>
            </View>

            <View style={styles.spark}>
                <Sparkline
                    values={market.sparkline}
                    color={trendColor}
                    width={CARD_WIDTH - CARD_PADDING * 2}
                    height={SPARK_HEIGHT}
                />
            </View>

            <Text style={styles.price} numberOfLines={1}>
                {formatPrice(market.price)}
            </Text>
            <Text style={[styles.change, { color: trendColor }]}>{formatChange(change)}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    strip: {
        gap: Space.sm + 2,
        paddingHorizontal: Space.xl,
    },

    card: {
        width: CARD_WIDTH,
        padding: CARD_PADDING,
        borderRadius: Radius.lg + 2,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    cardPressed: {
        backgroundColor: Colors.surface3,
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm,
    },

    symbol: {
        ...Type.smallMedium,
        fontSize: 13,
        color: Colors.textPrimary,
    },

    spark: {
        marginTop: Space.sm + 2,
        marginBottom: Space.sm,
    },

    price: {
        ...Type.bodyMedium,
        color: Colors.textPrimary,
    },

    change: {
        ...Type.smallMedium,
        marginTop: 2,
    },
});
