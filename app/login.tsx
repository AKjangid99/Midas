import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/auth';
import { Colors, FontFamily } from '@/theme/theme';

export default function LoginScreen() {
    const { signIn, signUp } = useAuth();

    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isSignUp = mode === 'signup';

    async function handleSubmit() {
        if (!username.trim() || !password) {
            setError('Enter a username and password.');
            return;
        }

        setError('');
        setSubmitting(true);

        try {
            await (isSignUp ? signUp : signIn)(username.trim(), password);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
            setSubmitting(false);
        }
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <Text style={styles.title}>{isSignUp ? 'Create account' : 'Sign in'}</Text>

                <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Username"
                    placeholderTextColor={Colors.textTertiary}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.input}
                />

                <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password"
                    placeholderTextColor={Colors.textTertiary}
                    secureTextEntry
                    autoCapitalize="none"
                    onSubmitEditing={handleSubmit}
                    style={styles.input}
                />

                {error !== '' && <Text style={styles.error}>{error}</Text>}

                <Pressable
                    style={({ pressed }) => [styles.button, (pressed || submitting) && styles.pressed]}
                    onPress={handleSubmit}
                    disabled={submitting}
                    accessibilityRole="button"
                >
                    {submitting ? (
                        <ActivityIndicator color={Colors.onAccent} />
                    ) : (
                        <Text style={styles.buttonText}>{isSignUp ? 'Sign up' : 'Sign in'}</Text>
                    )}
                </Pressable>

                <View style={styles.switchRow}>
                    <Text style={styles.switchText}>
                        {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                    </Text>
                    <Pressable
                        onPress={() => {
                            setMode(isSignUp ? 'signin' : 'signup');
                            setError('');
                        }}
                        accessibilityRole="button"
                    >
                        <Text style={styles.switchLink}>{isSignUp ? 'Sign in' : 'Sign up'}</Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 12,
    },

    title: {
        marginBottom: 12,
        fontFamily: FontFamily.semibold,
        fontSize: 28,
        color: Colors.textPrimary,
    },

    input: {
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
        color: Colors.textPrimary,
        fontFamily: FontFamily.regular,
        fontSize: 15,
    },

    error: {
        color: Colors.negative,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    button: {
        marginTop: 4,
        paddingVertical: 15,
        alignItems: 'center',
        borderRadius: 999,
        backgroundColor: Colors.accent,
    },

    pressed: {
        opacity: 0.85,
    },

    buttonText: {
        color: Colors.onAccent,
        fontFamily: FontFamily.semibold,
        fontSize: 16,
    },

    switchRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 6,
        marginTop: 8,
    },

    switchText: {
        color: Colors.textSecondary,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    switchLink: {
        color: Colors.accent,
        fontFamily: FontFamily.semibold,
        fontSize: 13,
    },
});
