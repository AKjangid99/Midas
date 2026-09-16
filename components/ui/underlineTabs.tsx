import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { selectionFeedback } from '@/lib/haptics';
import { Colors, FontFamily } from '@/theme/theme';

type Tab<K extends string> = { key: K; label: string };

type UnderlineTabsProps<K extends string> = {
    tabs: Tab<K>[];
    value: K;
    onChange?: (key: K) => void;
    style?: StyleProp<ViewStyle>;
};

/** Text tabs over a hairline, with a gold underline on the active tab. */
export default function UnderlineTabs<K extends string>({
    tabs,
    value,
    onChange,
    style,
}: UnderlineTabsProps<K>) {
    return (
        <View style={[styles.row, style]} accessibilityRole="tablist">
            {tabs.map((tab) => {
                const active = tab.key === value;

                return (
                    <Pressable
                        key={tab.key}
                        onPress={() => {
                            if (active || !onChange) return;
                            selectionFeedback();
                            onChange(tab.key);
                        }}
                        style={styles.tab}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        hitSlop={6}
                    >
                        <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
                        {active && <View style={styles.underline} />}
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 22,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    tab: {
        paddingVertical: 10,
    },

    label: {
        fontFamily: FontFamily.medium,
        fontSize: 14,
        color: Colors.textTertiary,
    },

    labelActive: {
        color: Colors.textPrimary,
    },

    underline: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: -1,
        height: 1.5,
        borderRadius: 1,
        backgroundColor: Colors.accent,
    },
});
