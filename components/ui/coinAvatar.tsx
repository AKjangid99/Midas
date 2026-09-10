import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/theme/theme';

// Symbol glyph and a muted tint per asset, so BTC is always the same
// everywhere. RGB triplets so the tint can be applied at any opacity.
const COINS: Record<string, { glyph: string; rgb: [number, number, number] }> = {
    BTC: { glyph: '₿', rgb: [214, 160, 96] },
    ETH: { glyph: 'Ξ', rgb: [150, 160, 190] },
    SOL: { glyph: '◎', rgb: [120, 180, 160] },
    XRP: { glyph: '✕', rgb: [130, 160, 190] },
    DOGE: { glyph: 'Ð', rgb: [196, 172, 110] },
    AVAX: { glyph: 'A', rgb: [200, 110, 110] },
    ARB: { glyph: '◆', rgb: [120, 150, 195] },
    LINK: { glyph: '⬡', rgb: [110, 135, 200] },
    USDC: { glyph: '$', rgb: [120, 150, 200] },
    USD: { glyph: '$', rgb: [120, 150, 200] },
};

const FALLBACK_RGB: [number, number, number] = [150, 150, 155];

type CoinAvatarProps = {
    symbol: string;
    size?: number;
};

export default function CoinAvatar({ symbol, size = 34 }: CoinAvatarProps) {
    const coin = COINS[symbol];
    const [r, g, b] = coin?.rgb ?? FALLBACK_RGB;
    const glyph = coin?.glyph ?? symbol.charAt(0);

    return (
        <View
            style={[
                styles.circle,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: `rgba(${r},${g},${b},0.14)`,
                    borderColor: `rgba(${r},${g},${b},0.24)`,
                },
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no"
        >
            <Text style={[styles.glyph, { fontSize: size * 0.46, color: `rgb(${r},${g},${b})` }]}>
                {glyph}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    circle: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        backgroundColor: Colors.surface3,
    },

    glyph: {
        fontWeight: '500',
        includeFontPadding: false,
    },
});
