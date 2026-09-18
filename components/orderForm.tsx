import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LeverageChip, LeverageOptions } from '@/components/orderTicket/leverageSelector';
import SideToggle, { type OrderSide } from '@/components/orderTicket/sideToggle';
import SizeSlider from '@/components/orderTicket/sizeSlider';
import TicketField from '@/components/orderTicket/ticketField';
import Button from '@/components/ui/button';
import CoinAvatar from '@/components/ui/coinAvatar';
import UnderlineTabs from '@/components/ui/underlineTabs';
import { useToast, type ToastOptions } from '@/contexts/toast';
import type { NewOrder } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { baseAsset, formatPrice, perpLabel, usd } from '@/lib/format';
import type { OrderOutcome } from '@/lib/portfolio';
import { Colors, FontFamily, Space, Type } from '@/theme/theme';

import BottomSheet from './bottomSheet';

export type { OrderSide };

type OrderType = 'limit' | 'market';

const ORDER_TYPE_TABS: { key: OrderType; label: string }[] = [
    { key: 'market', label: 'Market' },
    { key: 'limit', label: 'Limit' },
];

// Orders went out at 1x before leverage was selectable; keep that as the default.
const DEFAULT_LEVERAGE = 1;
const QUANTITY_DECIMALS = 4;
const SHEET_REST_FRACTION = 0.82;


function placedOrderToast(order: NewOrder, outcome: OrderOutcome): ToastOptions {
    const side = order.side === 'buy' ? 'Long' : 'Short';
    const base = baseAsset(order.symbol);
    const { filledQuantity, averagePrice } = outcome;
    const average = averagePrice !== undefined ? `avg ${formatPrice(averagePrice)}` : '';

    if (filledQuantity >= order.quantity) {
        return { variant: 'success', title: `${side} ${filledQuantity} ${base} filled`, detail: average };
    }

    if (filledQuantity > 0) {
        return {
            variant: 'success',
            title: 'Order partially filled',
            detail: `${filledQuantity} of ${order.quantity} ${base} · ${average}; the rest is on the book`,
        };
    }

    return {
        variant: 'info',
        title: order.orderType === 'limit' ? 'Limit order placed' : 'Order placed',
        detail: `${side} ${order.quantity} ${base} @ ${formatPrice(order.price)}`,
    };
}

/** Rounds down so a slider-sized order never exceeds what the account can afford. */
function formatQuantity(quantity: number): string {
    if (!(quantity > 0)) return '';
    const factor = 10 ** QUANTITY_DECIMALS;
    return String(Math.floor(quantity * factor) / factor);
}

type OrderFormProps = {
    symbol: string;
    /** Latest market price. Market orders are sent at this price. */
    lastPrice: number;
    /** Free balance, used for the size slider and the summary. */
    available: number;
    visible: boolean;
    /** Side selected when the form opens (the Long or Short button tapped). */
    initialSide?: OrderSide;
    onClose: () => void;
    onSubmit: (order: NewOrder) => Promise<OrderOutcome>;
};

export default function OrderForm({
    symbol,
    lastPrice,
    available,
    visible,
    initialSide = 'buy',
    onClose,
    onSubmit,
}: OrderFormProps) {
    const [side, setSide] = useState<OrderSide>(initialSide);
    const [orderType, setOrderType] = useState<OrderType>('limit');
    const [leverage, setLeverage] = useState(DEFAULT_LEVERAGE);
    const [leverageOpen, setLeverageOpen] = useState(false);

    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    // Each time the sheet opens, start on the side the user tapped.
    useEffect(() => {
        if (visible) setSide(initialSide);
    }, [visible, initialSide]);

    const base = baseAsset(symbol);
    const isLong = side === 'buy';
    const sideColor = isLong ? Colors.positive : Colors.negative;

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

    const marginRequired = orderValue !== undefined ? orderValue / leverage : undefined;

    // The slider sizes against everything the free balance can open at this leverage.
    const maxQuantity = referencePrice > 0 ? (available * leverage) / referencePrice : 0;
    const sizeFraction =
        maxQuantity > 0 && quantityNumber > 0 ? Math.min(quantityNumber / maxQuantity, 1) : 0;

    const clearError = () => setError('');

    const handleSideChange = (next: OrderSide) => {
        setSide(next);
        clearError();
    };

    const handleOrderTypeChange = (next: OrderType) => {
        setOrderType(next);
        clearError();
    };

    const handleLeverageChange = (next: number) => {
        setLeverage(next);
        setLeverageOpen(false);
    };

    const handlePriceChange = (value: string) => {
        setPrice(value);
        clearError();
    };

    const handleQuantityChange = (value: string) => {
        setQuantity(value);
        clearError();
    };

    const handleSizeFraction = (fraction: number) => {
        setQuantity(formatQuantity(maxQuantity * fraction));
        clearError();
    };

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
            const order: NewOrder = {
                symbol,
                side,
                orderType,
                quantity: quantityNumber,
                price: orderPrice,
                leverage,
            };
            const outcome = await onSubmit(order);

            toast.show(placedOrderToast(order, outcome));
            setPrice('');
            setQuantity('');
            onClose();
        } catch (e) {

            toast.show({ variant: 'error', title: 'Order rejected', detail: errorMessage(e) });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDismiss = () => {
        setError('');
        setLeverageOpen(false);
        onClose();
    };

    return (
        <BottomSheet
            title={perpLabel(symbol)}
            visible={visible}
            onClose={handleDismiss}
            restFraction={SHEET_REST_FRACTION}
            leading={<CoinAvatar symbol={base} size={28} />}
            trailing={
                <LeverageChip
                    value={leverage}
                    open={leverageOpen}
                    onPress={() => setLeverageOpen((open) => !open)}
                />
            }
        >
            {leverageOpen && <LeverageOptions value={leverage} onChange={handleLeverageChange} />}

            <SideToggle value={side} onChange={handleSideChange} />

            <UnderlineTabs
                tabs={ORDER_TYPE_TABS}
                value={orderType}
                onChange={handleOrderTypeChange}
                style={styles.orderTypes}
            />

            <View style={styles.fields}>
                {orderType === 'limit' && (
                    <TicketField
                        label="Price"
                        value={price}
                        onChangeText={handlePriceChange}
                        unit="USD"
                        labelAccessory={
                            <Pressable
                                onPress={() => handlePriceChange(String(lastPrice))}
                                hitSlop={8}
                                accessibilityRole="button"
                                accessibilityLabel="Use last price"
                            >
                                <Text style={styles.lastPrice}>Last</Text>
                            </Pressable>
                        }
                    />
                )}

                <TicketField
                    label="Size"
                    value={quantity}
                    onChangeText={handleQuantityChange}
                    unit={base}
                    labelAccessory={
                        orderValue !== undefined && (
                            <Text style={styles.estimate}>≈ {usd(orderValue)}</Text>
                        )
                    }
                />
            </View>

            <View style={styles.slider}>
                <SizeSlider
                    value={sizeFraction}
                    onChange={handleSizeFraction}
                    color={sideColor}
                    disabled={maxQuantity <= 0}
                />
            </View>

            <View style={styles.summary}>
                <SummaryRow
                    label="Margin required"
                    value={marginRequired !== undefined ? usd(marginRequired) : '—'}
                />
                <SummaryRow label="Available" value={usd(available)} />
            </View>

            {error !== '' && <Text style={styles.error}>{error}</Text>}

            <Button
                title={`Place ${isLong ? 'long' : 'short'} order`}
                variant={isLong ? 'long' : 'short'}
                onPress={handlePlaceOrder}
                loading={submitting}
                style={styles.submit}
            />
        </BottomSheet>
    );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{label}</Text>
            <Text style={styles.summaryValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    orderTypes: {
        marginTop: Space.md,
    },

    fields: {
        gap: Space.sm + 2,
        marginTop: Space.lg,
    },

    lastPrice: {
        fontFamily: FontFamily.monoMedium,
        fontSize: 10,
        letterSpacing: 0.9,
        textTransform: 'uppercase',
        color: Colors.accent,
    },

    estimate: {
        ...Type.mono,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    slider: {
        marginTop: Space.lg,
    },

    summary: {
        marginTop: Space.lg,
        paddingTop: Space.sm,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },

    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 5,
    },

    summaryLabel: {
        ...Type.body,
        fontSize: 13,
        color: Colors.textSecondary,
    },

    summaryValue: {
        ...Type.body,
        fontSize: 13,
        color: Colors.textPrimary,
    },

    error: {
        ...Type.small,
        marginTop: Space.md,
        color: Colors.negative,
    },

    submit: {
        marginTop: Space.lg,
    },
});
