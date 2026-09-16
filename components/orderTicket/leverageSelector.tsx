import { Pressable, StyleSheet, Text, View } from 'react-native';

import { selectionFeedback } from '@/lib/haptics';
import { Colors, FontFamily, Radius, Space } from '@/theme/theme';

export const LEVERAGE_OPTIONS = [1, 2, 5, 10, 20] as const;

type LeverageChipProps = {
    value: number;
    open: boolean;
    onPress: () => void;
};

/** Gold chip in the sheet header showing the current leverage. */
export function LeverageChip({ value, open, onPress }: LeverageChipProps) {
    return (
        <Pressable
            style={[styles.chip, open && styles.chipOpen]}
            onPress={onPress}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Leverage ${value}x, change`}
        >
            <Text style={styles.chipText}>{value}× Leverage</Text>
        </Pressable>
    );
}

type LeverageOptionsProps = {
    value: number;
    onChange: (leverage: number) => void;
};

/** Row of leverage choices, shown under the header while the chip is open. */
export function LeverageOptions({ value, onChange }: LeverageOptionsProps) {
    return (
        <View style={styles.options}>
            {LEVERAGE_OPTIONS.map((option) => {
                const active = option === value;

                return (
                    <Pressable
                        key={option}
                        style={[styles.option, active && styles.optionActive]}
                        onPress={() => {
                            selectionFeedback();
                            onChange(option);
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                    >
                        <Text style={[styles.optionText, active && styles.optionTextActive]}>
                            {option}×
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: Radius.sm - 2,
        borderWidth: 1,
        borderColor: Colors.accentLine,
    },

    chipOpen: {
        backgroundColor: Colors.accentSoft,
    },

    chipText: {
        fontFamily: FontFamily.monoMedium,
        fontSize: 11,
        color: Colors.accent,
    },

    options: {
        flexDirection: 'row',
        gap: Space.sm,
        marginBottom: Space.md,
    },

    option: {
        flex: 1,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Radius.sm,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.background,
    },

    optionActive: {
        borderColor: Colors.accentLine,
        backgroundColor: Colors.accentSoft,
    },

    optionText: {
        fontFamily: FontFamily.monoMedium,
        fontSize: 12,
        color: Colors.textSecondary,
    },

    optionTextActive: {
        color: Colors.accent,
    },
});
