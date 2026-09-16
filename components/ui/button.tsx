import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { tapFeedback } from '@/lib/haptics';
import { Colors, FontFamily, Radius } from '@/theme/theme';

type Variant = 'long' | 'short' | 'primary' | 'ghost';

const VARIANTS: Record<Variant, { background: string; text: string; border?: string }> = {
    long: { background: Colors.buttonLong, text: Colors.onButton },
    short: { background: Colors.buttonShort, text: Colors.onButton },
    primary: { background: Colors.accent, text: Colors.onAccent },
    ghost: { background: 'transparent', text: Colors.textSecondary, border: Colors.borderStrong },
};

type ButtonProps = {
    title: string;
    onPress?: () => void;
    variant?: Variant;
    disabled?: boolean;
    loading?: boolean;
    icon?: ReactNode;
    height?: number;
    style?: StyleProp<ViewStyle>;
};

/** Solid, flat action button. */
export default function Button({
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    loading = false,
    icon,
    height = 46,
    style,
}: ButtonProps) {
    const tone = VARIANTS[variant];
    const inactive = disabled || loading;

    return (
        <Pressable
            onPress={() => {
                tapFeedback();
                onPress?.();
            }}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityState={{ disabled: inactive, busy: loading }}
            style={({ pressed }) => [
                styles.base,
                {
                    height,
                    backgroundColor: tone.background,
                    borderColor: tone.border ?? 'transparent',
                    borderWidth: tone.border ? 1 : 0,
                },
                pressed && styles.pressed,
                inactive && styles.disabled,
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={tone.text} />
            ) : (
                <>
                    {icon}
                    <Text style={[styles.title, { color: tone.text }]}>{title}</Text>
                </>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderRadius: Radius.md,
        paddingHorizontal: 16,
    },

    pressed: {
        opacity: 0.85,
        transform: [{ scale: 0.99 }],
    },

    disabled: {
        opacity: 0.5,
    },

    title: {
        fontFamily: FontFamily.semibold,
        fontSize: 14,
        letterSpacing: -0.1,
    },
});
