import { Colors } from '@/theme/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Market = {
    symbol: string;
    name: string;
    price: string;
    change: string;
    favorite: boolean;
    type: 'perp' | 'spot';
};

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

    return (
        <Pressable
            style={styles.container}
            onPress={() => onPress(market.symbol)}
        >
            {/* Favorite */}
            <Pressable
                style={styles.starContainer}
                onPress={(event) => {
                    event.stopPropagation();
                    onToggleFavorite(market.symbol);
                }}
            >
                <Text style={styles.star}>
                    {market.favorite ? '★' : '☆'}
                </Text>
            </Pressable>

            {/* Market information */}
            <View style={styles.marketInfo}>
                <Text style={styles.symbol}>{market.symbol}</Text>

                <Text style={styles.name}>{market.name}</Text>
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
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    starContainer: {
        marginRight: 12,
        padding: 4,
    },

    star: {
        fontSize: 22,
        color: Colors.star,
    },

    marketInfo: {
        flex: 1,
    },

    symbol: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    name: {
        marginTop: 4,
        fontSize: 13,
        color: Colors.textSecondary,
    },

    right: {
        alignItems: 'flex-end',
    },

    price: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
    },

    change: {
        marginTop: 4,
        fontSize: 14,
    },

    positive: {
        color: Colors.positive,
    },

    negative: {
        color: Colors.negative,
    },
});