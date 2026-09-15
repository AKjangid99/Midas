import { StyleSheet, Text, View } from 'react-native';

import { Colors, Space, Type } from '@/theme/theme';

const AVATAR_SIZE = 46;

type ProfileHeaderProps = {
    username: string;
};

/** Initials in a gold ring, next to the username. */
export default function ProfileHeader({ username }: ProfileHeaderProps) {
    return (
        <View style={styles.row}>
            <View style={styles.avatar}>
                <Text style={styles.initials}>{username.slice(0, 2).toUpperCase()}</Text>
            </View>

            <View>
                <Text style={styles.username}>{username}</Text>
                <Text style={styles.caption}>Perps account</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
    },

    avatar: {
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: AVATAR_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.accentLine,
    },

    initials: {
        ...Type.bodyLg,
        color: Colors.accent,
    },

    username: {
        ...Type.title,
        color: Colors.textPrimary,
    },

    caption: {
        ...Type.label,
        marginTop: 3,
        color: Colors.textTertiary,
    },
});
