import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius } from '@/theme/theme';

type CardProps = PropsWithChildren<{ style?: StyleProp<ViewStyle> }>;

/** Elevated surface with a hairline border. */
export default function Card({ style, children }: CardProps) {
    return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: Radius.xl,
        borderWidth: 1,
        borderColor: Colors.border,
    },
});
