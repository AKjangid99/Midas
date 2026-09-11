import { useId, useMemo } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

type SparklineProps = {
    values: number[];
    color: string;
    width: number;
    height: number;
    strokeWidth?: number;
    /** Draw a soft gradient under the line. */
    filled?: boolean;
};

const FILL_TOP_OPACITY = 0.26;

/** Small price line with an optional gradient area underneath. */
export default function Sparkline({
    values,
    color,
    width,
    height,
    strokeWidth = 1.4,
    filled = true,
}: SparklineProps) {
    // SVG ids are document-wide on web, so every instance needs its own.
    const gradientId = `spark-${useId().replace(/:/g, '')}`;

    const paths = useMemo(() => {
        if (values.length < 2 || width <= 0 || height <= 0) return null;

        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min || 1;

        // Inset by the stroke so the extremes are not clipped at the edges.
        const inset = strokeWidth;
        const usableHeight = Math.max(height - inset * 2, 1);

        const points = values.map((value, index) => {
            const x = (index / (values.length - 1)) * width;
            const y = inset + ((max - value) / range) * usableHeight;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        });

        const line = `M${points.join('L')}`;
        const area = `${line}L${width},${height}L0,${height}Z`;

        return { line, area };
    }, [values, width, height, strokeWidth]);

    if (!paths) return <Svg width={width} height={height} />;

    return (
        <Svg width={width} height={height} pointerEvents="none">
            {filled && (
                <>
                    <Defs>
                        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0" stopColor={color} stopOpacity={FILL_TOP_OPACITY} />
                            <Stop offset="1" stopColor={color} stopOpacity={0} />
                        </LinearGradient>
                    </Defs>
                    <Path d={paths.area} fill={`url(#${gradientId})`} />
                </>
            )}

            <Path
                d={paths.line}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </Svg>
    );
}
