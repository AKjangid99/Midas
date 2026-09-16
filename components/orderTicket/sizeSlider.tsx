import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

import { selectionFeedback } from '@/lib/haptics';
import { Colors, Space, Type } from '@/theme/theme';

const STOPS = [0, 0.25, 0.5, 0.75, 1];
const STOP_LABELS = ['0', '25%', '50%', '75%', 'Max'];

// Within this distance of a stop, the knob snaps onto it.
const SNAP_DISTANCE = 0.03;

const TRACK_HEIGHT = 22;
const KNOB_SIZE = 18;
const DOT_SIZE = 8;

type SizeSliderProps = {
    /** Fraction of the maximum size, 0–1. */
    value: number;
    onChange: (fraction: number) => void;
    color: string;
    disabled?: boolean;
};

/** Drag (or tap) to size the order as a share of what the account can afford. */
export default function SizeSlider({ value, onChange, color, disabled = false }: SizeSliderProps) {
    const trackWidth = useSharedValue(0);
    const clamped = Math.min(Math.max(value, 0), 1);
    const percent = `${clamped * 100}%` as const;

    const pan = Gesture.Pan()
        .enabled(!disabled)
        .minDistance(0)
        .onBegin((event) => {
            runOnJS(onChange)(fractionAt(event.x, trackWidth.value));
        })
        .onUpdate((event) => {
            runOnJS(onChange)(fractionAt(event.x, trackWidth.value));
        });

    return (
        <View style={disabled && styles.disabled}>
            <GestureDetector gesture={pan}>
                <View
                    style={styles.track}
                    onLayout={(event) => {
                        trackWidth.value = event.nativeEvent.layout.width;
                    }}
                    accessibilityRole="adjustable"
                    accessibilityLabel="Order size"
                    accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
                >
                    <View style={styles.rail} />
                    <View style={[styles.fill, { width: percent, backgroundColor: color }]} />

                    {STOPS.map((stop) => (
                        <View
                            key={stop}
                            style={[
                                styles.dot,
                                { left: `${stop * 100}%` },
                                stop <= clamped && { backgroundColor: color },
                            ]}
                        />
                    ))}

                    <View style={[styles.knob, { left: percent }]} />
                </View>
            </GestureDetector>

            <View style={styles.labels}>
                {STOPS.map((stop, index) => (
                    <Pressable
                        key={stop}
                        onPress={() => {
                            selectionFeedback();
                            onChange(stop);
                        }}
                        disabled={disabled}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Size ${STOP_LABELS[index]}`}
                    >
                        <Text style={styles.label}>{STOP_LABELS[index]}</Text>
                    </Pressable>
                ))}
            </View>
        </View>
    );
}

/** Touch x → fraction of the track, snapped to a nearby stop. Runs on the UI thread. */
function fractionAt(x: number, width: number): number {
    'worklet';
    if (width <= 0) return 0;

    const fraction = Math.min(Math.max(x / width, 0), 1);

    for (const stop of STOPS) {
        if (Math.abs(fraction - stop) <= SNAP_DISTANCE) return stop;
    }

    return fraction;
}

const styles = StyleSheet.create({
    disabled: {
        opacity: 0.4,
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

    labels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Space.xs,
    },

    label: {
        ...Type.label,
        color: Colors.textTertiary,
    },
});
