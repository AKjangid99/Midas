import { ReactNode, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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

import { X } from 'lucide-react-native';

import { Colors, Radius, Space, Type } from '@/theme/theme';

// How much of the screen the sheet covers when fully expanded, and where it
// rests when first opened. Both are fractions of the window height.
const FULL_FRACTION = 0.92;
const DEFAULT_REST_FRACTION = 0.58;

const SPRING = { damping: 22, stiffness: 220, mass: 0.6 } as const;

// Past this much drag below the resting point (or a fast enough flick) the
// sheet closes instead of snapping back.
const DISMISS_DRAG = 110;
const DISMISS_VELOCITY = 900;

type BottomSheetProps = {
    title: string;
    visible: boolean;
    onClose: () => void;
    children: ReactNode;
    /** Shown before the title, e.g. a coin avatar. */
    leading?: ReactNode;
    /** Shown between the title and the close button, e.g. a leverage chip. */
    trailing?: ReactNode;
    /** Fraction of the window height the sheet covers when it first opens. */
    restFraction?: number;
};

/**
 * Draggable bottom sheet shell: backdrop, grabber, title/close header, and
 * pan-to-dismiss. Shared by OrderForm and OrderBook so the slide-up
 * interaction feels identical everywhere it's used.
 */
export default function BottomSheet({
    title,
    visible,
    onClose,
    children,
    leading,
    trailing,
    restFraction = DEFAULT_REST_FRACTION,
}: BottomSheetProps) {
    const insets = useSafeAreaInsets();
    const { height: windowHeight } = useWindowDimensions();

    const sheetHeight = Math.round(windowHeight * FULL_FRACTION);
    // Distance the sheet sits below its fully expanded position when resting.
    const restOffset = Math.max(sheetHeight - Math.round(windowHeight * restFraction), 0);

    // Kept mounted through the closing animation so the sheet slides out
    // instead of vanishing the moment `visible` flips to false.
    const [mounted, setMounted] = useState(visible);

    const translateY = useSharedValue(sheetHeight);
    const dragStart = useSharedValue(0);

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

    return (
        <Modal
            visible={mounted}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <GestureHandlerRootView style={styles.root}>
                <Animated.View style={[styles.backdrop, backdropStyle]}>
                    <Pressable
                        style={styles.flex}
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Close sheet"
                    />
                </Animated.View>

                <Animated.View style={[styles.sheet, { height: sheetHeight }, sheetStyle]}>
                    <GestureDetector gesture={panGesture}>
                        <View style={styles.dragArea}>
                            <View style={styles.grabber} />

                            <View style={styles.header}>
                                {leading}
                                <Text style={styles.title}>{title}</Text>
                                {trailing}

                                <Pressable
                                    onPress={onClose}
                                    hitSlop={12}
                                    accessibilityRole="button"
                                    accessibilityLabel="Close"
                                >
                                    <X size={20} strokeWidth={1.5} color={Colors.textSecondary} />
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
                        {children}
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
        backgroundColor: Colors.overlay,
    },

    sheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: Space.xl,
        paddingTop: Space.sm + 2,
        borderTopLeftRadius: Radius.xl + 8,
        borderTopRightRadius: Radius.xl + 8,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderColor: Colors.borderStrong,
    },

    dragArea: {
        paddingBottom: 4,
    },

    grabber: {
        alignSelf: 'center',
        width: 38,
        height: 4,
        borderRadius: Radius.full,
        backgroundColor: Colors.surface3,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm + 2,
        marginTop: Space.lg,
        marginBottom: Space.lg,
    },

    title: {
        ...Type.title,
        flex: 1,
        color: Colors.textPrimary,
    },
});
