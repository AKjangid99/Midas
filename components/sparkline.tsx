import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

type SparklineProps = {
    values: number[];
    color: string;
    width: number;
    height: number;
    strokeWidth?: number;
};

/**
 * A polyline drawn without SVG: each segment is a thin View rotated to match
 * its slope. Cheap enough for a list row, and it keeps the dependency list
 * empty — react-native-svg is not part of this project.
 */
export default function Sparkline({
    values,
    color,
    width,
    height,
    strokeWidth = 1.5,
}: SparklineProps) {
    const segments = useMemo(() => {
        if (values.length < 2 || width <= 0 || height <= 0) return [];

        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min || 1;

        // Inset by the stroke so the extremes are not clipped at the edges.
        const inset = strokeWidth;
        const usable = Math.max(height - inset * 2, 1);

        const points = values.map((value, index) => ({
            x: (index / (values.length - 1)) * width,
            y: inset + ((max - value) / range) * usable,
        }));

        return points.slice(0, -1).map((point, index) => {
            const next = points[index + 1];

            const dx = next.x - point.x;
            const dy = next.y - point.y;
            const length = Math.hypot(dx, dy);

            return {
                key: index,
                // Rotation happens around the centre, so anchor there.
                left: (point.x + next.x) / 2 - length / 2,
                top: (point.y + next.y) / 2 - strokeWidth / 2,
                width: length,
                angle: `${Math.atan2(dy, dx)}rad`,
            };
        });
    }, [values, width, height, strokeWidth]);

    return (
        <View style={{ width, height }} pointerEvents="none">
            {segments.map((segment) => (
                <View
                    key={segment.key}
                    style={[
                        styles.segment,
                        {
                            left: segment.left,
                            top: segment.top,
                            width: segment.width,
                            height: strokeWidth,
                            borderRadius: strokeWidth / 2,
                            backgroundColor: color,
                            transform: [{ rotate: segment.angle }],
                        },
                    ]}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    segment: {
        position: 'absolute',
    },
});
