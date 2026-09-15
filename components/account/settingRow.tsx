import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import Icon from '@/components/ui/icon';
import { Colors, Space, Type } from '@/theme/theme';

type SettingRowProps = {
    icon: LucideIcon;
    label: string;
    onPress?: () => void;
};

/** Icon, label and chevron; one line in the settings list. */
export default function SettingRow({ icon, label, onPress }: SettingRowProps) {
    return (
        <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={onPress}
            accessibilityRole="button"
        >
            <Icon icon={icon} size={18} />
            <Text style={styles.label}>{label}</Text>
            <Icon icon={ChevronRight} size={18} color={Colors.textTertiary} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.md + 1,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    pressed: {
        opacity: 0.7,
    },

    label: {
        ...Type.body,
        flex: 1,
        color: Colors.textPrimary,
    },
});
