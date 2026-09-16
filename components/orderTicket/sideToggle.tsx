import { Pressable, StyleSheet, Text, View } from 'react-native';

import { selectionFeedback } from '@/lib/haptics';
import { Colors, Radius, Space, Type } from '@/theme/theme';

export type OrderSide = 'buy' | 'sell';

type SideToggleProps = {
    value: OrderSide;
    onChange: (side: OrderSide) => void;
};

const OPTIONS: { side: OrderSide; label: string }[] = [
    { side: 'buy', label: 'Long' },
    { side: 'sell', label: 'Short' },
];

/** Long / Short segmented control; the active half takes the side's tint. */
export default function SideToggle({ value, onChange }: SideToggleProps) {
    return (
        <View style={styles.track} accessibilityRole="tablist">
            {OPTIONS.map(({ side, label }) => {
                const active = side === value;
                const isLong = side === 'buy';

                return (
                    <Pressable
                        key={side}
                        style={[
                            styles.option,
                            active && (isLong ? styles.longActive : styles.shortActive),
                        ]}
                        onPress={() => {
                            if (active) return;
                            selectionFeedback();
                            onChange(side);
                        }}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                    >
                        <Text
                            style={[
                                styles.label,
                                active && { color: isLong ? Colors.positive : Colors.negative },
                            ]}
                        >
                            {label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        flexDirection: 'row',
        padding: Space.xs,
        borderRadius: Radius.lg,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    option: {
        flex: 1,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Radius.md,
        borderWidth: 1,
        borderColor: 'transparent',
    },

    longActive: {
        backgroundColor: Colors.positiveSoft,
        borderColor: Colors.positiveSoft,
    },

    shortActive: {
        backgroundColor: Colors.negativeSoft,
        borderColor: Colors.negativeSoft,
    },

    label: {
        ...Type.bodyMedium,
        color: Colors.textTertiary,
    },
});
