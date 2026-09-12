import * as Haptics from 'expo-haptics';
import { Star } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import CoinAvatar from '@/components/ui/coinAvatar';
import { Market } from '@/lib/types';
import { Colors, Space, Type } from '@/theme/theme';

const STAR_BUTTON_SIZE = 34;

type TradeHeaderProps = {
    market: Market;
    onToggleFavorite: (symbol: string) => void;
};

/** Coin, perp symbol and a favourite toggle. */
export default function TradeHeader({ market, onToggleFavorite }: TradeHeaderProps) {
    const handleFavorite = () => {
        if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }

        onToggleFavorite(market.symbol);
    };

    return (
        <View style={styles.row}>
            <CoinAvatar symbol={market.base} size={30} />
            <Text style={styles.symbol}>{market.base}-PERP</Text>

            <Pressable
                style={({ pressed }) => [styles.starButton, pressed && styles.starButtonPressed]}
                onPress={handleFavorite}
                accessibilityRole="button"
                accessibilityLabel={market.favorite ? 'Remove from favourites' : 'Add to favourites'}
            >
                <Star
                    size={16}
                    strokeWidth={1.5}
                    color={market.favorite ? Colors.star : Colors.textSecondary}
                    fill={market.favorite ? Colors.star : 'transparent'}
                />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm + 2,
    },

    symbol: {
        ...Type.title,
        flex: 1,
        color: Colors.textPrimary,
    },

    starButton: {
        width: STAR_BUTTON_SIZE,
        height: STAR_BUTTON_SIZE,
        borderRadius: STAR_BUTTON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    starButtonPressed: {
        backgroundColor: Colors.surface3,
    },
});
