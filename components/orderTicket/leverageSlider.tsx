import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

import { selectionFeedback } from '@/lib/haptics';
import { Colors, FontFamily, Space, Type } from '@/theme/theme';

const MIN_LEVERAGE = 1;
const MAX_LEVERAGE = 20;
const MARKS = [1, 5, 10, 15, 20];

const TRACK_HEIGHT = 22;
const KNOB_SIZE = 18;
const DOT_SIZE = 8;
const MARK_LABEL_WIDTH = 32;

type LeverageSliderProps = {
    value: number;
    onChange: (leverage: number) => void;
    color: string;
};

/** Drag (or tap a mark) to pick a whole-number leverage on a linear 1×–20× scale. */
export default function LeverageSlider({ value, onChange, color }: LeverageSliderProps) {
    const trackWidth = useSharedValue(0);
    const percent = positionOf(value);

    const select = (next: number) => {
        if (next === value) return;
        selectionFeedback();
        onChange(next);
    };

    const pan = Gesture.Pan()
        .minDistance(0)
        .onBegin((event) => {
            runOnJS(select)(leverageAt(event.x, trackWidth.value));
        })
        .onUpdate((event) => {
            runOnJS(select)(leverageAt(event.x, trackWidth.value));
        });

    return (
        <View>
            <View style={styles.header}>
                <Text style={styles.title}>Leverage</Text>
                <Text style={[styles.current, { color }]}>{value}×</Text>
            </View>

            <GestureDetector gesture={pan}>
                <View
                    style={styles.track}
                    onLayout={(event) => {
                        trackWidth.value = event.nativeEvent.layout.width;
                    }}
                    accessibilityRole="adjustable"
                    accessibilityLabel="Leverage"
                    accessibilityValue={{ min: MIN_LEVERAGE, max: MAX_LEVERAGE, now: value }}
                >
                    <View style={styles.rail} />
                    <View style={[styles.fill, { width: percent, backgroundColor: color }]} />

                    {MARKS.map((mark) => (
                        <View
                            key={mark}
                            style={[
                                styles.dot,
                                { left: positionOf(mark) },
                                mark <= value && { backgroundColor: color },
                            ]}
                        />
                    ))}

                    <View style={[styles.knob, { left: percent }]} />
                </View>
            </GestureDetector>

            <View style={styles.marks}>
                {MARKS.map((mark) => (
                    <Pressable
                        key={mark}
                        style={[styles.mark, { left: positionOf(mark) }]}
                        onPress={() => select(mark)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Leverage ${mark}x`}
                        accessibilityState={{ selected: mark === value }}
                    >
                        <Text style={[styles.label, mark === value && styles.labelActive]}>{mark}×</Text>
                    </Pressable>
                ))}
            </View>
        </View>
    );
}

/** Where a leverage sits along the track, as a CSS percentage. */
function positionOf(leverage: number) {
    const fraction = (leverage - MIN_LEVERAGE) / (MAX_LEVERAGE - MIN_LEVERAGE);
    return `${fraction * 100}%` as const;
}

/** Touch x → nearest whole leverage. Runs on the UI thread. */
function leverageAt(x: number, width: number): number {
    'worklet';
    if (width <= 0) return MIN_LEVERAGE;

    const fraction = Math.min(Math.max(x / width, 0), 1);
    return Math.round(MIN_LEVERAGE + fraction * (MAX_LEVERAGE - MIN_LEVERAGE));
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Space.sm,
    },

    title: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    current: {
        fontFamily: FontFamily.monoMedium,
        fontSize: 13,
    },

    track: {
        height: TRACK_HEIGHT,
        justifyContent: 'center',
        marginHorizontal: KNOB_SIZE / 2,
    },

    rail: {
        height: 2,
        borderRadius: 1,
        backgroundColor: Colors.surface3,
    },

    fill: {
        position: 'absolute',
        left: 0,
        height: 2,
        borderRadius: 1,
    },

    dot: {
        position: 'absolute',
        width: DOT_SIZE,
        height: DOT_SIZE,
        marginLeft: -DOT_SIZE / 2,
        borderRadius: DOT_SIZE / 2,
        backgroundColor: Colors.surface3,
        borderWidth: 1.5,
        borderColor: Colors.surface,
    },

    knob: {
        position: 'absolute',
        width: KNOB_SIZE,
        height: KNOB_SIZE,
        marginLeft: -KNOB_SIZE / 2,
        borderRadius: KNOB_SIZE / 2,
        backgroundColor: Colors.textPrimary,
    },

    // Same inset as the track, so each mark label centers under its dot.
    marks: {
        height: 16,
        marginTop: Space.xs,
        marginHorizontal: KNOB_SIZE / 2,
    },

    mark: {
        position: 'absolute',
        width: MARK_LABEL_WIDTH,
        marginLeft: -MARK_LABEL_WIDTH / 2,
        alignItems: 'center',
    },

    label: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    labelActive: {
        color: Colors.textPrimary,
    },
});
