import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import ChartHost from '@/components/chart/chartHost';
import { ChartHandle, ChartRange } from '@/components/chart/types';
import { useCandles } from '@/hooks/use-candles';
import { formatPrice, priceDecimals } from '@/lib/format';
import { selectionFeedback } from '@/lib/haptics';
import { Candle, Market, Timeframe, TIMEFRAMES } from '@/lib/types';
import { Colors, FontFamily, Radius, Space, Type } from '@/theme/theme';

type PriceChartProps = {
    market: Market;
};

function formatVolume(value: number) {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
    return value.toFixed(2);
}

/**
 * Candles, volume, pan, pinch-zoom and crosshair come from lightweight-charts
 * (see components/chart). This file owns the native chrome around it: the
 * timeframe chips and the OHLC legend shown while scrubbing. The price
 * readout lives in the Trade screen header.
 */
export default function PriceChart({ market }: PriceChartProps) {
    const [timeframe, setTimeframe] = useState<Timeframe>('1D');
    const [activeCandle, setActiveCandle] = useState<Candle | null>(null);
    const [range, setRange] = useState<ChartRange>({ bars: 0, moved: false });

    const chartRef = useRef<ChartHandle>(null);
    const decimals = priceDecimals(market.price);

    const { candles, live } = useCandles(market.symbol, timeframe);

    const handleCrosshair = useCallback((candle: Candle | null) => {
        // The chart only reports a change of candle, so every call is a step.
        if (candle) selectionFeedback();
        setActiveCandle(candle);
    }, []);

    return (
        <View style={styles.container}>
            <TimeframeChips value={timeframe} onChange={setTimeframe} />

            <View style={styles.plotArea}>
                <ChartHost
                    ref={chartRef}
                    candles={candles}
                    live={live}
                    onCrosshair={handleCrosshair}
                    onRange={setRange}
                />

                {activeCandle && (
                    <View style={styles.overlay} pointerEvents="none">
                        <OhlcLegend candle={activeCandle} decimals={decimals} />
                    </View>
                )}

                {/* Escape hatch back to the live edge once you have wandered off */}
                {range.moved && (
                    <Pressable
                        style={styles.reset}
                        onPress={() => chartRef.current?.fitContent()}
                        accessibilityRole="button"
                        accessibilityLabel="Reset chart scale"
                    >
                        <Text style={styles.resetText}>Auto</Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}

type TimeframeChipsProps = {
    value: Timeframe;
    onChange: (timeframe: Timeframe) => void;
};

function TimeframeChips({ value, onChange }: TimeframeChipsProps) {
    return (
        <View style={styles.timeframes}>
            {TIMEFRAMES.map((frame) => {
                const active = frame === value;

                return (
                    <Pressable
                        key={frame}
                        style={[styles.frame, active && styles.frameActive]}
                        onPress={() => {
                            selectionFeedback();
                            onChange(frame);
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                    >
                        <Text style={[styles.frameText, active && styles.frameTextActive]}>
                            {frame}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

type OhlcLegendProps = {
    candle: Candle;
    decimals: number;
};

function OhlcLegend({ candle, decimals }: OhlcLegendProps) {
    const isUp = candle.close >= candle.open;
    const changePercent = ((candle.close - candle.open) / candle.open) * 100;

    const values = [
        ['O', candle.open],
        ['H', candle.high],
        ['L', candle.low],
        ['C', candle.close],
    ] as const;

    return (
        <Animated.View entering={FadeIn.duration(120)} style={styles.ohlcBlock}>
            <View style={styles.ohlcRow}>
                {values.map(([label, value]) => (
                    <View key={label} style={styles.ohlcItem}>
                        <Text style={styles.ohlcLabel}>{label}</Text>
                        <Text style={[styles.ohlcValue, isUp ? styles.up : styles.down]}>
                            {formatPrice(value, decimals)}
                        </Text>
                    </View>
                ))}
            </View>

            <Text style={styles.ohlcMeta}>
                Vol {formatVolume(candle.volume)} · {changePercent.toFixed(2)}%
            </Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    plotArea: {
        flex: 1,
    },

    overlay: {
        position: 'absolute',
        top: Space.sm,
        left: Space.xl,
        paddingHorizontal: Space.sm,
        paddingVertical: Space.xs,
        borderRadius: Radius.sm,
        backgroundColor: Colors.background,
    },

    reset: {
        position: 'absolute',
        right: 70,
        bottom: 32,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: Radius.full,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    resetText: {
        ...Type.caption,
        color: Colors.textSecondary,
    },

    up: {
        color: Colors.chartUp,
    },

    down: {
        color: Colors.chartDown,
    },

    ohlcBlock: {
        gap: 3,
    },

    ohlcRow: {
        flexDirection: 'row',
        gap: 10,
    },

    ohlcItem: {
        flexDirection: 'row',
        gap: 3,
    },

    ohlcLabel: {
        ...Type.mono,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    ohlcValue: {
        ...Type.mono,
        fontSize: 11,
    },

    ohlcMeta: {
        ...Type.mono,
        fontSize: 10,
        color: Colors.textTertiary,
    },

    timeframes: {
        flexDirection: 'row',
        gap: Space.xs,
        paddingHorizontal: Space.lg,
        paddingVertical: Space.sm,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.border,
    },

    frame: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: Radius.sm,
    },

    frameActive: {
        backgroundColor: Colors.surface3,
    },

    frameText: {
        fontFamily: FontFamily.mono,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    frameTextActive: {
        color: Colors.textPrimary,
    },
});
