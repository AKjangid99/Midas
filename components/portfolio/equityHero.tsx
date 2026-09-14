import { StyleSheet, Text, View } from 'react-native';

import Amount from '@/components/ui/amount';
import { usd } from '@/lib/format';
import { accountSummary } from '@/lib/portfolio';
import { Colors, Radius, Space, Type } from '@/theme/theme';

type EquityHeroProps = {
    summary: ReturnType<typeof accountSummary>;
};

/** Account equity, unrealised PnL and the margin breakdown. */
export default function EquityHero({ summary }: EquityHeroProps) {
    const { equity, unrealised, marginUsed, notional, freeMargin } = summary;

    const inProfit = unrealised >= 0;
    const trendColor = inProfit ? Colors.positive : Colors.negative;
    const trendSoft = inProfit ? Colors.positiveSoft : Colors.negativeSoft;
    const sign = inProfit ? '+' : '−';

    // PnL relative to the equity the account had before it.
    const equityBeforePnl = equity - unrealised;
    const pnlPercent = equityBeforePnl > 0 ? (unrealised / equityBeforePnl) * 100 : 0;

    return (
        <View>
            <Text style={styles.label}>Account equity</Text>
            <Amount value={usd(equity)} style={styles.equity} />

            <View style={styles.pnlRow}>
                <Text style={[styles.pnl, { color: trendColor }]}>
                    {sign}
                    {usd(Math.abs(unrealised))}
                </Text>

                <View style={[styles.pnlPill, { backgroundColor: trendSoft }]}>
                    <Text style={[styles.pnl, { color: trendColor }]}>
                        {sign}
                        {Math.abs(pnlPercent).toFixed(2)}%
                    </Text>
                </View>

                <Text style={styles.pnlCaption}>unrealised</Text>
            </View>

            <View style={styles.stats}>
                <Stat label="Margin used" value={usd(marginUsed, 0)} />
                <Stat label="Notional" value={usd(notional, 0)} />
                <Stat label="Free margin" value={usd(freeMargin, 0)} />
            </View>
        </View>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    equity: {
        ...Type.display,
        marginTop: Space.xs + 2,
        color: Colors.textPrimary,
    },

    pnlRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm,
        marginTop: Space.xs,
    },

    pnl: {
        ...Type.smallMedium,
        fontSize: 13,
    },

    pnlPill: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: Radius.sm - 2,
    },

    pnlCaption: {
        ...Type.small,
        fontSize: 13,
        color: Colors.textTertiary,
    },

    stats: {
        flexDirection: 'row',
        marginTop: Space.xl,
        paddingTop: Space.lg,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },

    stat: {
        flex: 1,
    },

    statValue: {
        ...Type.bodyMedium,
        fontSize: 13.5,
        marginTop: Space.xs + 1,
        color: Colors.textPrimary,
    },
});
