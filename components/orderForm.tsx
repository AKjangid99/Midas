import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { NewOrder } from '@/lib/api';
import { Colors, FontFamily } from '@/theme/theme';

import BottomSheet from './bottomSheet';

export type OrderSide = 'buy' | 'sell';
type Side = OrderSide;
type OrderType = 'limit' | 'market';

const SIZE_PRESETS = [0.25, 0.5, 0.75, 1];

type OrderFormProps = {
    symbol: string;
    /** Latest market price. Market orders are sent at this price. */
    lastPrice: number;
    visible: boolean;
    /** Side selected when the form opens (the Long or Short button tapped). */
    initialSide?: Side;
    onClose: () => void;
    onSubmit: (order: NewOrder) => Promise<void>;
};

export default function OrderForm({
    symbol,
    lastPrice,
    visible,
    initialSide = 'buy',
    onClose,
    onSubmit,
}: OrderFormProps) {
    const [side, setSide] = useState<Side>(initialSide);
    const [orderType, setOrderType] = useState<OrderType>('limit');

    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');

    const [error, setError] = useState('');

    // Each time the sheet opens, start on the side the user tapped.
    useEffect(() => {
        if (visible) setSide(initialSide);
    }, [visible, initialSide]);
    const [submitting, setSubmitting] = useState(false);

    const isBuy = side === 'buy';
    const buttonColor = isBuy ? Colors.buttonLong : Colors.buttonShort;

    const quantityNumber = Number(quantity);
    const priceNumber = Number(price);

    // Market orders are valued at the last price.
    const referencePrice = orderType === 'limit' ? priceNumber : lastPrice;

    const orderValue =
        Number.isFinite(quantityNumber) &&
            Number.isFinite(referencePrice) &&
            quantity !== '' &&
            (orderType === 'market' || price !== '')
            ? quantityNumber * referencePrice
            : undefined;

    const handlePlaceOrder = async () => {
        if (submitting) return;

        setError('');

        // Quantity validation
        if (!quantity.trim()) {
            setError('Quantity is required');
            return;
        }

        if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) {
            setError('Quantity must be greater than 0');
            return;
        }

        if (orderType === 'market' && !(lastPrice > 0)) {
            setError('No market price yet. Try again in a moment.');
            return;
        }

        let orderPrice = lastPrice;

        if (orderType === 'limit') {
            if (!price.trim()) {
                setError('Price is required for limit orders');
                return;
            }

            if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
                setError('Price must be greater than 0');
                return;
            }

            orderPrice = priceNumber;
        }

        setSubmitting(true);

        try {
            await onSubmit({
                symbol,
                side,
                orderType,
                quantity: quantityNumber,
                price: orderPrice,
            });

            setPrice('');
            setQuantity('');
            onClose();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not place the order.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDismiss = () => {
        setError('');
        onClose();
    };

    return (
        <BottomSheet title={symbol} visible={visible} onClose={handleDismiss}>
            <View style={styles.segment}>
                <Pressable
                    style={[
                        styles.segmentItem,
                        isBuy && styles.segmentItemActiveBuy,
                    ]}
                    onPress={() => {
                        setSide('buy');
                        setError('');
                    }}
                >
                    <Text
                        style={[
                            styles.segmentText,
                            isBuy && styles.segmentTextActive,
                        ]}
                    >
                        Buy / Long
                    </Text>
                </Pressable>

                <Pressable
                    style={[
                        styles.segmentItem,
                        !isBuy && styles.segmentItemActiveSell,
                    ]}
                    onPress={() => {
                        setSide('sell');
                        setError('');
                    }}
                >
                    <Text
                        style={[
                            styles.segmentText,
                            !isBuy && styles.segmentTextActive,
                        ]}
                    >
                        Sell / Short
                    </Text>
                </Pressable>
            </View>

            {/* Limit / Market */}
            <View style={styles.orderTypes}>
                {(['limit', 'market'] as OrderType[]).map((type) => {
                    const active = orderType === type;

                    return (
                        <Pressable
                            key={type}
                            style={[styles.tab, active && styles.tabActive]}
                            onPress={() => {
                                setOrderType(type);
                                setError('');
                            }}
                        >
                            <Text
                                style={
                                    active ? styles.activeText : styles.inactiveText
                                }
                            >
                                {type === 'limit' ? 'Limit' : 'Market'}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            {orderType === 'limit' && (
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Price</Text>

                    <View style={styles.inputWrapper}>
                        <TextInput
                            value={price}
                            onChangeText={(value) => {
                                setPrice(value);
                                setError('');
                            }}
                            placeholder="0.00"
                            placeholderTextColor={Colors.textTertiary}
                            keyboardType="decimal-pad"
                            style={styles.input}
                        />
                        <Text style={styles.inputSuffix}>USD</Text>
                    </View>
                </View>
            )}

            {/* Quantity */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Quantity</Text>

                <View style={styles.inputWrapper}>
                    <TextInput
                        value={quantity}
                        onChangeText={(value) => {
                            setQuantity(value);
                            setError('');
                        }}
                        placeholder="0.00"
                        placeholderTextColor={Colors.textTertiary}
                        keyboardType="decimal-pad"
                        style={styles.input}
                    />
                    <Text style={styles.inputSuffix}>
                        {symbol.split('_')[0]}
                    </Text>
                </View>

                <View style={styles.presets}>
                    {SIZE_PRESETS.map((preset) => (
                        <Pressable
                            key={preset}
                            style={styles.preset}
                            onPress={() => {
                                setQuantity(String(preset));
                                setError('');
                            }}
                        >
                            <Text style={styles.presetText}>{preset}</Text>
                        </Pressable>
                    ))}
                </View>
            </View>

            {/* Order value summary */}
            <View style={styles.summary}>
                <Text style={styles.summaryLabel}>Order Value</Text>
                <Text style={styles.summaryValue}>
                    {orderValue !== undefined
                        ? `$${orderValue.toLocaleString('en-US', {
                            maximumFractionDigits: 2,
                        })}`
                        : '—'}
                </Text>
            </View>

            {error !== '' && <Text style={styles.error}>{error}</Text>}

            <Pressable
                style={({ pressed }) => [
                    styles.placeOrderButton,
                    { backgroundColor: buttonColor, opacity: pressed || submitting ? 0.6 : 1 },
                ]}
                onPress={handlePlaceOrder}
                disabled={submitting}
                accessibilityRole="button"
            >
                <Text style={styles.placeOrderText}>
                    {submitting ? 'Placing…' : `${isBuy ? 'Buy' : 'Sell'} ${symbol}`}
                </Text>
            </Pressable>
        </BottomSheet>
    );
}

const styles = StyleSheet.create({
    segment: {
        flexDirection: 'row',
        padding: 4,
        borderRadius: 12,
        backgroundColor: Colors.surfaceElevated,
    },

    segmentItem: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 9,
    },

    segmentItemActiveBuy: {
        backgroundColor: Colors.buttonLong,
    },

    segmentItemActiveSell: {
        backgroundColor: Colors.buttonShort,
    },

    segmentText: {
        fontFamily: FontFamily.semibold,
        fontSize: 14,
        color: Colors.textSecondary,
    },

    segmentTextActive: {
        color: Colors.onButton,
    },

    orderTypes: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 18,
    },

    tab: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: Colors.surfaceElevated,
    },

    tabActive: {
        backgroundColor: Colors.border,
    },

    activeText: {
        color: Colors.textPrimary,
        fontFamily: FontFamily.semibold,
        fontSize: 13,
    },

    inactiveText: {
        color: Colors.textSecondary,
        fontFamily: FontFamily.semibold,
        fontSize: 13,
    },

    inputContainer: {
        marginTop: 18,
    },

    label: {
        marginBottom: 8,
        color: Colors.textSecondary,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surfaceElevated,
    },

    input: {
        flex: 1,
        height: '100%',
        color: Colors.textPrimary,
        fontFamily: FontFamily.regular,
        fontSize: 16,
        fontVariant: ['tabular-nums'],
    },

    inputSuffix: {
        marginLeft: 8,
        color: Colors.textTertiary,
        fontFamily: FontFamily.semibold,
        fontSize: 13,
    },

    presets: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 10,
    },

    preset: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: Colors.surfaceElevated,
    },

    presetText: {
        color: Colors.textSecondary,
        fontFamily: FontFamily.semibold,
        fontSize: 12,
    },

    summary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 18,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },

    summaryLabel: {
        color: Colors.textSecondary,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    summaryValue: {
        color: Colors.textPrimary,
        fontFamily: FontFamily.semibold,
        fontSize: 15,
        fontVariant: ['tabular-nums'],
    },

    error: {
        marginTop: 10,
        color: Colors.negative,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },

    placeOrderButton: {
        marginTop: 18,
        paddingVertical: 15,
        alignItems: 'center',
        borderRadius: 12,
    },

    placeOrderText: {
        color: Colors.onButton,
        fontFamily: FontFamily.semibold,
        fontSize: 16,
    },
});
