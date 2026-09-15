import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '@/components/ui/button';
import { useAuth } from '@/contexts/auth';
import { Colors, FontFamily, Radius, Space, Type } from '@/theme/theme';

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
                <View style={styles.intro}>
                    <Text style={styles.caption}>Perpetuals</Text>
                    <Text style={styles.title}>{isSignUp ? 'Create account' : 'Sign in'}</Text>
                    <Text style={styles.subtitle}>
                        {isSignUp
                            ? 'Pick a username and password to start trading.'
                            : 'Welcome back. Sign in to continue trading.'}
                    </Text>
                </View>

                <LabelledInput
                    label="Username"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <LabelledInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    onSubmitEditing={handleSubmit}
                />

                {error !== '' && <Text style={styles.error}>{error}</Text>}

                <Button
                    title={isSignUp ? 'Create account' : 'Sign in'}
                    variant="primary"
                    height={50}
                    loading={submitting}
                    onPress={handleSubmit}
                    style={styles.submit}
                />

                <View style={styles.switchRow}>
                    <Text style={styles.switchText}>
                        {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                    </Text>
                    <Pressable
                        onPress={() => {
                            setMode(isSignUp ? 'signin' : 'signup');
                            setError('');
                        }}
                        hitSlop={8}
                        accessibilityRole="button"
                    >
                        <Text style={styles.switchLink}>{isSignUp ? 'Sign in' : 'Sign up'}</Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

type LabelledInputProps = TextInputProps & { label: string };

/** Text input with a small mono label above the value. */
function LabelledInput({ label, ...inputProps }: LabelledInputProps) {
    return (
        <View style={styles.field}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <TextInput
                {...inputProps}
                placeholderTextColor={Colors.textTertiary}
                accessibilityLabel={label}
                style={styles.input}
            />
        </View>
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
        paddingHorizontal: Space.xxl,
        gap: Space.md,
    },

    intro: {
        marginBottom: Space.lg,
    },

    caption: {
        ...Type.label,
        color: Colors.accent,
    },

    title: {
        ...Type.h1,
        marginTop: Space.sm,
        color: Colors.textPrimary,
    },

    subtitle: {
        ...Type.body,
        marginTop: Space.sm,
        color: Colors.textSecondary,
    },

    field: {
        paddingHorizontal: 14,
        paddingTop: Space.sm + 2,
        paddingBottom: Space.sm,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    fieldLabel: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    input: {
        fontFamily: FontFamily.regular,
        fontSize: 16,
        color: Colors.textPrimary,
        paddingVertical: Space.xs + 2,
    },

    error: {
        ...Type.small,
        fontSize: 13,
        color: Colors.negative,
    },

    submit: {
        marginTop: Space.xs,
    },

    switchRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 6,
        marginTop: Space.sm,
    },

    switchText: {
        ...Type.body,
        fontSize: 13,
        color: Colors.textSecondary,
    },

    switchLink: {
        ...Type.bodyMedium,
        fontSize: 13,
        color: Colors.accent,
    },
});
