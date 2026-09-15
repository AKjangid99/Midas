import { StyleSheet, Text, View } from 'react-native';

import Card from '@/components/ui/card';
import { usd } from '@/lib/format';
import { Colors, Space, Type } from '@/theme/theme';

const SEGMENT_COUNT = 30;

// Share of equity locked as margin at which the status changes.
const MODERATE_RATIO = 0.5;
const HIGH_RATIO = 0.8;

type MarginHealthProps = {
    marginUsed: number;
    freeMargin: number;
    equity: number;
};

function healthStatus(ratio: number) {
    if (ratio >= HIGH_RATIO) return { label: 'High risk', color: Colors.negative };
    if (ratio >= MODERATE_RATIO) return { label: 'Moderate', color: Colors.accent };
    return { label: 'Healthy', color: Colors.positive };
}

/** Segmented meter of how much of the account's equity is tied up as margin. */
export default function MarginHealth({ marginUsed, freeMargin, equity }: MarginHealthProps) {
    const ratio = equity > 0 ? Math.min(marginUsed / equity, 1) : 0;
    const status = healthStatus(ratio);
    const filledSegments = Math.round(ratio * SEGMENT_COUNT);

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.title}>Margin health</Text>
                <Text style={[styles.status, { color: status.color }]}>{status.label}</Text>
            </View>

            <View
                style={styles.meter}
                accessibilityRole="progressbar"
                accessibilityLabel="Margin in use"
                accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
            >
                {Array.from({ length: SEGMENT_COUNT }, (_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.segment,
                            index < filledSegments && { backgroundColor: status.color },
                        ]}
                    />
                ))}
            </View>

            <View style={styles.stats}>
                <Stat label="Used" value={usd(marginUsed, 0)} />
                <Stat label="Free" value={usd(freeMargin, 0)} />
                <Stat label="Ratio" value={`${(ratio * 100).toFixed(1)}%`} />
            </View>
        </Card>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        paddingHorizontal: Space.lg + 2,
        paddingVertical: Space.lg,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    title: {
        ...Type.bodyMedium,
        color: Colors.textPrimary,
    },

    status: {
        ...Type.smallMedium,
    },

    meter: {
        flexDirection: 'row',
        gap: 3,
        marginTop: Space.md,
    },

    segment: {
        flex: 1,
        height: 14,
        borderRadius: 2,
        backgroundColor: Colors.surface3,
    },

    stats: {
        flexDirection: 'row',
        marginTop: Space.lg,
    },

    stat: {
        flex: 1,
    },

    statLabel: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    statValue: {
        ...Type.bodyMedium,
        fontSize: 13,
        marginTop: Space.xs + 1,
        color: Colors.textPrimary,
    },
});
