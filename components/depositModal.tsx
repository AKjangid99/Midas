import { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';

import Button from '@/components/ui/button';
import ToastHost from '@/components/ui/toast';
import { useToast } from '@/contexts/toast';
import { errorMessage } from '@/lib/errors';
import { Colors, FontFamily, Radius, Space, Type } from '@/theme/theme';

type DepositModalProps = {
    visible: boolean;
    onClose: () => void;
    onDeposit: (amount: number) => Promise<void>;
};

export default function DepositModal({ visible, onClose, onDeposit }: DepositModalProps) {
    const toast = useToast();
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
            toast.show({
                variant: 'success',
                title: 'Deposit complete',
                detail: `${value.toLocaleString('en-US')} USDC added to your balance`,
            });
            close();
        } catch (e) {
            toast.show({ variant: 'error', title: 'Deposit failed', detail: errorMessage(e) });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
            <View style={styles.backdrop}>
                <View style={styles.card}>
                    <Text style={styles.title}>Deposit USDC</Text>
                    <Text style={styles.subtitle}>Added to your collateral right away.</Text>

                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Amount</Text>
                        <View style={styles.valueRow}>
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
                                accessibilityLabel="Deposit amount"
                                style={styles.input}
                            />
                            <Text style={styles.unit}>USDC</Text>
                        </View>
                    </View>

                    {error !== '' && <Text style={styles.error}>{error}</Text>}

                    <View style={styles.actions}>
                        <Button title="Cancel" variant="ghost" onPress={close} style={styles.action} />
                        <Button
                            title="Deposit"
                            variant="primary"
                            loading={submitting}
                            onPress={submit}
                            style={styles.action}
                        />
                    </View>
                </View>
            </View>

            <ToastHost />
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        justifyContent: 'center',
        padding: Space.xxl,
        backgroundColor: Colors.overlay,
    },

    card: {
        padding: Space.xl,
        borderRadius: Radius.xl,
        borderWidth: 1,
        borderColor: Colors.borderStrong,
        backgroundColor: Colors.surface,
    },

    title: {
        ...Type.title,
        color: Colors.textPrimary,
    },

    subtitle: {
        ...Type.small,
        marginTop: Space.xs,
        color: Colors.textTertiary,
    },

    field: {
        marginTop: Space.lg,
        paddingHorizontal: 14,
        paddingVertical: Space.sm + 2,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.background,
    },

    fieldLabel: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    valueRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    input: {
        flex: 1,
        fontFamily: FontFamily.medium,
        fontSize: 22,
        letterSpacing: -0.4,
        fontVariant: ['tabular-nums'],
        color: Colors.textPrimary,
        paddingVertical: Space.xs,
    },

    unit: {
        ...Type.body,
        color: Colors.textSecondary,
    },

    error: {
        ...Type.small,
        marginTop: Space.sm,
        color: Colors.negative,
    },

    actions: {
        flexDirection: 'row',
        gap: Space.sm + 2,
        marginTop: Space.xl,
    },

    action: {
        flex: 1,
    },
});
