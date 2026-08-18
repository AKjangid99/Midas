import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/theme/theme';
// import { useAuth } from '@/contexts/auth';

export default function AccountScreen() {
    // const { session, signOut } = useAuth();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Account</Text>
            {/* {session ? <Text style={[styles.email, { color: theme.icon }]}>{session}</Text> : null} */}

            {/* <Pressable
                // onPress={signOut}
                accessibilityRole="button"
                style={({ pressed }) => [
                    styles.button,
                    { borderColor: theme.tint, opacity: pressed ? 0.6 : 1 },
                ]}>
                <Text style={[styles.buttonText, { color: theme.tint }]}>Sign out</Text>
            </Pressable> */}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        backgroundColor: Colors.background,
    },

    title: {
        fontSize: 32,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    email: {
        fontSize: 16,
    },

    button: {
        marginTop: 12,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth * 2,
    },

    buttonText: {
        fontSize: 16,
        fontWeight: '700',
    },
});
