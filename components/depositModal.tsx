import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, FontFamily } from '@/theme/theme';

type DepositModalProps = {
    visible: boolean;
    onClose: () => void;
    onDeposit: (amount: number) => Promise<void>;
};

export default function DepositModal({ visible, onClose, onDeposit }: DepositModalProps) {
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const close = () => {
        setAmount('');
        setError('');
        onClose();
    };

    const submit = async () => {
        const value = Number(amount);

        if (!Number.isFinite(value) || value <= 0) {
            setError('Amount must be greater than 0');
            return;
        }

        setError('');
        setSubmitting(true);

        try {
            await onDeposit(value);
            close();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Deposit failed.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
            <View style={styles.backdrop}>
                <View style={styles.card}>
                    <Text style={styles.title}>Deposit USDC</Text>

                    <TextInput
                        value={amount}
                        onChangeText={(value) => {
                            setAmount(value);
                            setError('');
                        }}
                        placeholder="0.00"
                        placeholderTextColor={Colors.textTertiary}
                        keyboardType="decimal-pad"
                        autoFocus
                        style={styles.input}
                    />

                    {error !== '' && <Text style={styles.error}>{error}</Text>}

                    <View style={styles.actions}>
                        <Pressable style={styles.button} onPress={close} accessibilityRole="button">
                            <Text style={styles.buttonText}>Cancel</Text>
                        </Pressable>

                        <Pressable
                            style={[styles.button, styles.primary, submitting && styles.disabled]}
                            onPress={submit}
                            disabled={submitting}
                            accessibilityRole="button"
                        >
                            <Text style={styles.buttonText}>{submitting ? 'Depositing…' : 'Deposit'}</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: Colors.overlay,
    },

    card: {
        padding: 20,
        gap: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    title: {
        fontFamily: FontFamily.semibold,
        fontSize: 16,
        color: Colors.textPrimary,
    },

    input: {
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surfaceElevated,
        color: Colors.textPrimary,
        fontFamily: FontFamily.regular,
        fontSize: 16,
    },

    error: {
        color: Colors.negative,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    actions: {
        flexDirection: 'row',
        gap: 8,
    },

    button: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 12,
        backgroundColor: Colors.surfaceElevated,
    },

    primary: {
        backgroundColor: Colors.accent,
    },

    disabled: {
        opacity: 0.6,
    },

    buttonText: {
        fontFamily: FontFamily.semibold,
        fontSize: 14,
        color: Colors.textPrimary,
    },
});
