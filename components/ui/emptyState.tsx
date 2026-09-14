import { StyleSheet, Text, View } from 'react-native';

import { Colors, Space, Type } from '@/theme/theme';

type EmptyStateProps = {
    title: string;
    hint: string;
};

/** Quiet placeholder for an empty list. */
export default function EmptyState({ title, hint }: EmptyStateProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.hint}>{hint}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        paddingVertical: Space.xxxl,
    },

    title: {
        ...Type.bodyMedium,
        color: Colors.textSecondary,
    },

    hint: {
        ...Type.small,
        marginTop: Space.xs,
        color: Colors.textTertiary,
    },
});
