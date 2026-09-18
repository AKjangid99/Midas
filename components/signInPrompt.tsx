import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { Colors, Space, Type } from '@/theme/theme';

const ICON_CIRCLE_SIZE = 44;

type SignInPromptProps = {
    /** One line on what signing in unlocks here. */
    message: string;
};

/** Shown to guests in place of account-only content. */
export default function SignInPrompt({ message }: SignInPromptProps) {
    return (
        <Card style={styles.card}>
            <View style={styles.iconCircle}>
                <Icon icon={Lock} size={20} color={Colors.accent} />
            </View>

            <Text style={styles.title}>Sign in to continue</Text>
            <Text style={styles.message}>{message}</Text>

            <Button
                title="Sign in"
                variant="primary"
                onPress={() => router.push('/login')}
                style={styles.button}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        alignItems: 'center',
        padding: Space.xxl,
    },

    iconCircle: {
        width: ICON_CIRCLE_SIZE,
        height: ICON_CIRCLE_SIZE,
        borderRadius: ICON_CIRCLE_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.accentSoft,
    },

    title: {
        ...Type.title,
        marginTop: Space.lg,
        color: Colors.textPrimary,
    },

    message: {
        ...Type.body,
        marginTop: Space.xs + 2,
        textAlign: 'center',
        color: Colors.textSecondary,
    },

    button: {
        alignSelf: 'stretch',
        marginTop: Space.xl,
    },
});
