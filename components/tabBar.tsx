import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { ArrowLeftRight, ChartLine, ChartPie, UserRound, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Icon from '@/components/ui/icon';
import { Colors, FontFamily } from '@/theme/theme';

const BAR_HEIGHT = 52;
const ICON_SIZE = 19;
const INDICATOR_WIDTH = 18;

// Keyed by route file name in app/(tabs).
const TAB_ICONS: Record<string, LucideIcon> = {
    index: ChartLine,
    trade: ArrowLeftRight,
    positions: ChartPie,
    account: UserRound,
};

/**
 * Docked bottom bar: every tab keeps its label, and the active one gets a
 * gold icon plus a short gold indicator on the top edge.
 */
export default function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label = options.title ?? route.name;
                const focused = state.index === index;

                const handlePress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!focused && !event.defaultPrevented) {
                        navigation.navigate(route.name, route.params);
                    }
                };

                return (
                    <TabBarItem
                        key={route.key}
                        label={label}
                        icon={TAB_ICONS[route.name] ?? ChartLine}
                        focused={focused}
                        onPress={handlePress}
                    />
                );
            })}
        </View>
    );
}

type TabBarItemProps = {
    label: string;
    icon: LucideIcon;
    focused: boolean;
    onPress: () => void;
};

function TabBarItem({ label, icon, focused, onPress }: TabBarItemProps) {
    const handlePressIn = () => {
        if (process.env.EXPO_OS === 'ios') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
    };

    return (
        <Pressable
            style={styles.item}
            onPress={onPress}
            onPressIn={handlePressIn}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: focused }}
        >
            {focused && <View style={styles.indicator} />}

            <Icon
                icon={icon}
                size={ICON_SIZE}
                color={focused ? Colors.accent : Colors.textTertiary}
            />

            <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: 'row',
        paddingHorizontal: 10,
        backgroundColor: Colors.background,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },

    item: {
        flex: 1,
        height: BAR_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
    },

    indicator: {
        position: 'absolute',
        top: -1,
        width: INDICATOR_WIDTH,
        height: 2,
        borderBottomLeftRadius: 2,
        borderBottomRightRadius: 2,
        backgroundColor: Colors.accent,
        shadowColor: Colors.accent,
        shadowOpacity: 0.6,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 0 },
    },

    label: {
        fontFamily: FontFamily.medium,
        fontSize: 10,
        color: Colors.textTertiary,
    },

    labelFocused: {
        color: Colors.textPrimary,
    },
});
