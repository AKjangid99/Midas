import { CircleAlert, CircleCheck, Info, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Icon from '@/components/ui/icon';
import { useCurrentToast, type ToastVariant } from '@/contexts/toast';
import { Colors, Radius, Space, Type } from '@/theme/theme';

const VARIANTS: Record<ToastVariant, { icon: LucideIcon; color: string; tint: string }> = {
    success: { icon: CircleCheck, color: Colors.positive, tint: Colors.positiveSoft },
    error: { icon: CircleAlert, color: Colors.negative, tint: Colors.negativeSoft },
    info: { icon: Info, color: Colors.accent, tint: Colors.accentSoft },
};


export default function ToastHost() {
    const { toast, dismiss } = useCurrentToast();
    const insets = useSafeAreaInsets();

    if (!toast) return null;

    const variant = VARIANTS[toast.variant];

    return (
        <View style={[styles.host, { top: insets.top + Space.sm }]} pointerEvents="box-none">
            <Animated.View key={toast.id} entering={FadeInUp.duration(220)} exiting={FadeOutUp.duration(180)}>
                <Pressable
                    style={[styles.card, { borderColor: variant.tint }]}
                    onPress={dismiss}
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                    accessibilityHint="Tap to dismiss"
                >
                    <View style={[styles.iconCircle, { backgroundColor: variant.tint }]}>
                        <Icon icon={variant.icon} size={18} color={variant.color} />
                    </View>

                    <View style={styles.text}>
                        <Text style={styles.title} numberOfLines={1}>
                            {toast.title}
                        </Text>
                        {toast.detail ? (
                            <Text style={styles.detail} numberOfLines={2}>
                                {toast.detail}
                            </Text>
                        ) : null}
                    </View>
                </Pressable>
            </Animated.View>
        </View>
    );
}

const ICON_CIRCLE_SIZE = 32;

const styles = StyleSheet.create({
    host: {
        position: 'absolute',
        left: Space.lg,
        right: Space.lg,
        zIndex: 1000,
        elevation: 1000,
    },

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.md,
        paddingHorizontal: Space.md + 2,
        borderRadius: Radius.lg,
        borderWidth: 1,
        backgroundColor: Colors.surfaceElevated,
        boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
    },

    iconCircle: {
        width: ICON_CIRCLE_SIZE,
        height: ICON_CIRCLE_SIZE,
        borderRadius: ICON_CIRCLE_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
    },

    text: {
        flex: 1,
    },

    title: {
        ...Type.bodyMedium,
        color: Colors.textPrimary,
    },

    detail: {
        ...Type.small,
        marginTop: 2,
        color: Colors.textSecondary,
    },
});
