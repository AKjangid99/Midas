import { StyleSheet, Text, View } from 'react-native';

import Amount from '@/components/ui/amount';
import { formatChange, formatCompact, formatPrice, marketChange, priceDecimals } from '@/lib/format';
import { Market } from '@/lib/types';
import { Colors, Radius, Space, Type } from '@/theme/theme';

// The hero price always shows cents, even where lists round them away.
const MIN_HERO_DECIMALS = 2;

type PriceSummaryProps = {
    market: Market;
};

/** Big last price, 24h change and the 24h high / low / volume strip. */
export default function PriceSummary({ market }: PriceSummaryProps) {
    const decimals = Math.max(priceDecimals(market.price), MIN_HERO_DECIMALS);
    const change = marketChange(market);
    const changeAbsolute = market.price - market.open;
    const trendColor = change >= 0 ? Colors.positive : Colors.negative;
    const trendSoft = change >= 0 ? Colors.positiveSoft : Colors.negativeSoft;
    const sign = changeAbsolute >= 0 ? '+' : '−';

    return (
        <View>
            <Amount value={formatPrice(market.price, decimals)} style={styles.price} />

            <View style={styles.changeRow}>
                <Text style={[styles.change, { color: trendColor }]}>
                    {sign}
                    {formatPrice(Math.abs(changeAbsolute), decimals)}
                </Text>

                <View style={[styles.changePill, { backgroundColor: trendSoft }]}>
                    <Text style={[styles.change, { color: trendColor }]}>{formatChange(change)}</Text>
                </View>

                <Text style={styles.period}>24h</Text>
            </View>

            <View style={styles.stats}>
                <Stat label="24h High" value={formatPrice(market.high, decimals)} />
                <Stat label="24h Low" value={formatPrice(market.low, decimals)} />
                <Stat label="24h Vol" value={formatCompact(market.volume)} />
            </View>
        </View>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <View>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    price: {
        ...Type.displaySm,
        color: Colors.textPrimary,
    },

    changeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm,
        marginTop: Space.xs,
    },

    change: {
        ...Type.smallMedium,
        fontSize: 13,
    },

    changePill: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: Radius.sm - 2,
    },

    period: {
        ...Type.small,
        fontSize: 13,
        color: Colors.textTertiary,
    },

    stats: {
        flexDirection: 'row',
        gap: Space.xl + 4,
        marginTop: Space.lg,
    },

    statLabel: {
        ...Type.label,
        fontSize: 9.5,
        color: Colors.textTertiary,
    },

    statValue: {
        ...Type.bodyMedium,
        fontSize: 13,
        marginTop: Space.xs,
        color: Colors.textPrimary,
    },
});
