import { useEffect, useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    useWindowDimensions,
    View,
} from 'react-native';
import {
    Gesture,
    GestureDetector,
    GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MockOrder } from '@/data/mockOrders';
import { Colors } from '@/theme/theme';

type Side = 'buy' | 'sell';
type OrderType = 'limit' | 'market';

const SIZE_PRESETS = [0.25, 0.5, 0.75, 1];

// How much of the screen the sheet covers when fully expanded, and where it
// rests when first opened. Both are fractions of the window height.
const FULL_FRACTION = 0.92;
const REST_FRACTION = 0.58;

const SPRING = { damping: 22, stiffness: 220, mass: 0.6 } as const;

// Past this much drag below the resting point (or a fast enough flick) the
// sheet closes instead of snapping back.
const DISMISS_DRAG = 110;
const DISMISS_VELOCITY = 900;

type OrderFormProps = {
    symbol: string;
    visible: boolean;
    onClose: () => void;
    onOrderCreated: (order: MockOrder) => void;
};

export default function OrderForm({
    symbol,
    visible,
    onClose,
    onOrderCreated,
}: OrderFormProps) {
    const insets = useSafeAreaInsets();
    const { height: windowHeight } = useWindowDimensions();

    const sheetHeight = Math.round(windowHeight * FULL_FRACTION);
    // Distance the sheet sits below its fully expanded position when resting.
    const restOffset = Math.max(sheetHeight - Math.round(windowHeight * REST_FRACTION), 0);

    // Kept mounted through the closing animation so the sheet slides out
    // instead of vanishing the moment `visible` flips to false.
    const [mounted, setMounted] = useState(visible);

    const translateY = useSharedValue(sheetHeight);
    const dragStart = useSharedValue(0);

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

    useEffect(() => {
        if (visible) {
            setMounted(true);
            translateY.value = sheetHeight;
            translateY.value = withSpring(restOffset, SPRING);
            return;
        }

        translateY.value = withTiming(sheetHeight, { duration: 200 }, (finished) => {
            if (finished) {
                runOnJS(setMounted)(false);
            }
        });
    }, [visible, sheetHeight, restOffset, translateY]);

    // Drag handle: follows the finger between fully expanded (0) and the
    // bottom of the screen, then snaps to the nearest stop or dismisses.
    const panGesture = Gesture.Pan()
        .onStart(() => {
            dragStart.value = translateY.value;
        })
        .onUpdate((event) => {
            const next = dragStart.value + event.translationY;
            translateY.value = Math.min(Math.max(next, 0), sheetHeight);
        })
        .onEnd((event) => {
            if (
                translateY.value > restOffset + DISMISS_DRAG ||
                event.velocityY > DISMISS_VELOCITY
            ) {
                runOnJS(onClose)();
                return;
            }

            const expand =
                translateY.value < restOffset / 2 || event.velocityY < -DISMISS_VELOCITY;

            translateY.value = withSpring(expand ? 0 : restOffset, SPRING);
        });

    const sheetStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: interpolate(translateY.value, [0, sheetHeight], [1, 0], 'clamp'),
    }));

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

        // A placed order lands in Open Orders behind the sheet — get out of the way.
        onClose();
    };

    const handleDismiss = () => {
        setError('');
        onClose();
    };

    return (
        <Modal
            visible={mounted}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={handleDismiss}
        >
            <GestureHandlerRootView style={styles.root}>
                {/* Dimmed area above the sheet — tapping it closes the form */}
                <Animated.View style={[styles.backdrop, backdropStyle]}>
                    <Pressable style={styles.flex} onPress={handleDismiss} />
                </Animated.View>

                <Animated.View
                    style={[styles.sheet, { height: sheetHeight }, sheetStyle]}
                >
                    <GestureDetector gesture={panGesture}>
                        {/* Only the handle and title drag, so the form below
                            still scrolls normally. */}
                        <View style={styles.dragArea}>
                            <View style={styles.grabber} />

                            <View style={styles.header}>
                                <Text style={styles.title}>{symbol}</Text>

                                <Pressable
                                    onPress={handleDismiss}
                                    hitSlop={12}
                                    accessibilityRole="button"
                                    accessibilityLabel="Close order form"
                                >
                                    <Text style={styles.close}>✕</Text>
                                </Pressable>
                            </View>
                        </View>
                    </GestureDetector>

                    <Animated.ScrollView
                        style={styles.flex}
                        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                        automaticallyAdjustKeyboardInsets
                    >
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
                    </Animated.ScrollView>
                </Animated.View>
            </GestureHandlerRootView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },

    flex: {
        flex: 1,
    },

    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },

    sheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 16,
        paddingTop: 8,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderColor: Colors.border,
    },

    dragArea: {
        paddingBottom: 4,
    },

    grabber: {
        alignSelf: 'center',
        width: 40,
        height: 4,
        borderRadius: 999,
        backgroundColor: Colors.border,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
        marginBottom: 16,
    },

    title: {
        color: Colors.textPrimary,
        fontSize: 17,
        fontWeight: '700',
    },

    close: {
        color: Colors.textSecondary,
        fontSize: 16,
        fontWeight: '700',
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
