import { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { MockOrder } from '@/data/mockOrders';
import { Colors } from '@/theme/theme';

type Side = 'buy' | 'sell';
type OrderType = 'limit' | 'market';

const SIZE_PRESETS = [0.25, 0.5, 0.75, 1];

type OrderFormProps = {
    symbol: string;
    onOrderCreated: (order: MockOrder) => void;
};

export default function OrderForm({
    symbol,
    onOrderCreated,
}: OrderFormProps) {
    const [side, setSide] = useState<Side>('buy');
    const [orderType, setOrderType] = useState<OrderType>('limit');

    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');

    const [error, setError] = useState('');

    const isBuy = side === 'buy';
    const accent = isBuy ? Colors.positive : Colors.negative;

    const quantityNumber = Number(quantity);
    const priceNumber = Number(price);

    const orderValue =
        orderType === 'limit' &&
            Number.isFinite(quantityNumber) &&
            Number.isFinite(priceNumber) &&
            quantity !== '' &&
            price !== ''
            ? quantityNumber * priceNumber
            : undefined;

    const handlePlaceOrder = () => {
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

        // Price validation — only limit orders carry a price
        let limitPrice: number | undefined;

        if (orderType === 'limit') {
            if (!price.trim()) {
                setError('Price is required for limit orders');
                return;
            }

            if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
                setError('Price must be greater than 0');
                return;
            }

            limitPrice = priceNumber;
        }

        onOrderCreated({
            // Date.now() alone collides on rapid taps within the same millisecond.
            id: `order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            symbol,
            side,
            orderType,
            quantity: quantityNumber,
            status: 'open',
            ...(limitPrice !== undefined && { price: limitPrice }),
        });

        setPrice('');
        setQuantity('');
    };

    return (
        <View style={styles.container}>
            {/* Buy / Sell segmented control */}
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

            {/* Price — limit orders only */}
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
                        {symbol.replace('-PERP', '')}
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
                    { backgroundColor: accent, opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={handlePlaceOrder}
                accessibilityRole="button"
            >
                <Text style={styles.placeOrderText}>
                    {isBuy ? 'Buy' : 'Sell'} {symbol}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
        padding: 16,
        borderRadius: 16,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },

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
        backgroundColor: Colors.positive,
    },

    segmentItemActiveSell: {
        backgroundColor: Colors.negative,
    },

    segmentText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.textSecondary,
    },

    segmentTextActive: {
        color: '#FFFFFF',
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
        fontSize: 13,
        fontWeight: '700',
    },

    inactiveText: {
        color: Colors.textSecondary,
        fontSize: 13,
        fontWeight: '600',
    },

    inputContainer: {
        marginTop: 18,
    },

    label: {
        marginBottom: 8,
        color: Colors.textSecondary,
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
        fontSize: 16,
        fontVariant: ['tabular-nums'],
    },

    inputSuffix: {
        marginLeft: 8,
        color: Colors.textTertiary,
        fontSize: 13,
        fontWeight: '600',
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
        fontSize: 12,
        fontWeight: '600',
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
        fontSize: 13,
    },

    summaryValue: {
        color: Colors.textPrimary,
        fontSize: 15,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },

    error: {
        marginTop: 10,
        color: Colors.negative,
        fontSize: 13,
    },

    placeOrderButton: {
        marginTop: 18,
        paddingVertical: 15,
        alignItems: 'center',
        borderRadius: 12,
    },

    placeOrderText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
});
