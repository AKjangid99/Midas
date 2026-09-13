import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, FontFamily, Radius, Space, Type } from '@/theme/theme';

type TicketFieldProps = {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    /** Unit shown on the right of the value, e.g. "USD" or "BTC". */
    unit: string;
    /** Extra element on the label row, e.g. a "Last" shortcut or a USD estimate. */
    labelAccessory?: ReactNode;
};

/** Large numeric input with a mono label and a unit. */
export default function TicketField({
    label,
    value,
    onChangeText,
    unit,
    labelAccessory,
}: TicketFieldProps) {
    return (
        <View style={styles.field}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>{label}</Text>
                {labelAccessory}
            </View>

            <View style={styles.valueRow}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder="0.00"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="decimal-pad"
                    accessibilityLabel={label}
                />
                <Text style={styles.unit}>{unit}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    field: {
        paddingHorizontal: 14,
        paddingVertical: Space.sm + 2,
        borderRadius: Radius.lg,
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    label: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    valueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },

    input: {
        flex: 1,
        fontFamily: FontFamily.medium,
        fontSize: 20,
        letterSpacing: -0.4,
        fontVariant: ['tabular-nums'],
        color: Colors.textPrimary,
        paddingVertical: Space.xs,
    },

    unit: {
        ...Type.body,
        fontSize: 13,
        color: Colors.textSecondary,
    },
});
