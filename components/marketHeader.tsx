import { StyleSheet, Text, View } from 'react-native';

import { Market } from '@/data/markets';
import { Colors } from '@/theme/theme';

type MarketHeaderProps = {
    market: Market;
};

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
        </View>
    );
}

export default function MarketHeader({ market }: MarketHeaderProps) {
    const isPositive = market.change.startsWith('+');

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <View style={styles.identity}>
                    <Text style={styles.symbol}>{market.symbol}</Text>
                    <Text style={styles.name}>{market.name}</Text>
                </View>

                <View
                    style={[
                        styles.changePill,
                        isPositive ? styles.pillPositive : styles.pillNegative,
                    ]}
                >
                    <Text
                        style={[
                            styles.changeText,
                            isPositive ? styles.positive : styles.negative,
                        ]}
                    >
                        {market.change}
                    </Text>
                </View>
            </View>

            <Text style={styles.price}>{market.price}</Text>

            <View style={styles.statsRow}>
                <Stat label="24h High" value={market.high} />
                <Stat label="24h Low" value={market.low} />
                <Stat label="24h Vol" value={market.volume} />
                <Stat label="Funding" value={market.funding} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderRadius: 16,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    identity: {
        flexShrink: 1,
    },

    symbol: {
        fontSize: 20,
        fontWeight: '700',
        color: Colors.textPrimary,
        letterSpacing: 0.5,
    },

    name: {
        marginTop: 2,
        fontSize: 13,
        color: Colors.textSecondary,
    },

    changePill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },

    pillPositive: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },

    pillNegative: {
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
    },

    changeText: {
        fontSize: 13,
        fontWeight: '700',
    },

    positive: {
        color: Colors.positive,
    },

    negative: {
        color: Colors.negative,
    },

    price: {
        marginTop: 14,
        fontSize: 32,
        fontWeight: '700',
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    statsRow: {
        flexDirection: 'row',
        marginTop: 16,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },

    stat: {
        flex: 1,
    },

    statLabel: {
        fontSize: 11,
        color: Colors.textTertiary,
    },

    statValue: {
        marginTop: 4,
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },
});
