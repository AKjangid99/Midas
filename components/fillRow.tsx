import { StyleSheet, Text, View } from 'react-native';

import CoinAvatar from '@/components/ui/coinAvatar';
import { baseAsset, formatPrice, perpLabel, usd } from '@/lib/format';
import { Fill } from '@/lib/types';
import { Colors, Space, Type } from '@/theme/theme';

type FillRowProps = {
    fill: Fill;
};

function formatTime(timestamp: string) {
    const date = new Date(timestamp);

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/** One executed trade: market, side and time on the left; price and size on the right. */
export default function FillRow({ fill }: FillRowProps) {
    const base = baseAsset(fill.symbol);
    const isLong = fill.side === 'buy';

    return (
        <View style={styles.row}>
            <CoinAvatar symbol={base} size={30} />

            <View style={styles.info}>
                <Text style={styles.symbol}>{perpLabel(fill.symbol)}</Text>
                <Text style={styles.meta}>
                    <Text style={{ color: isLong ? Colors.positive : Colors.negative }}>
                        {isLong ? 'Long' : 'Short'}
                    </Text>
                    {' · '}
                    {formatTime(fill.timestamp)}
                </Text>
            </View>

            <View style={styles.right}>
                <Text style={styles.price}>{formatPrice(fill.price)}</Text>
                <Text style={styles.meta}>
                    {fill.quantity} {base} · {usd(fill.price * fill.quantity, 0)}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    info: {
        flex: 1,
    },

    symbol: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    meta: {
        ...Type.small,
        marginTop: 3,
        color: Colors.textTertiary,
    },

    right: {
        alignItems: 'flex-end',
    },

    price: {
        ...Type.bodyMedium,
        color: Colors.textPrimary,
    },
});
