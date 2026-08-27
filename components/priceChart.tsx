import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import ChartHost from '@/components/chart/chartHost';
import { ChartHandle, ChartRange } from '@/components/chart/types';
import {
    buildCandles,
    Candle,
    parsePrice,
    Timeframe,
    TIMEFRAMES,
} from '@/data/mockCandles';
import { Market } from '@/data/markets';
import { Colors } from '@/theme/theme';

// Deep history so there is somewhere to pan back to.
const HISTORY = 600;

type PriceChartProps = {
    market: Market;
};

function decimalsFor(value: number) {
    if (value >= 1000) return 0;
    if (value >= 10) return 2;
    if (value >= 1) return 3;
    return 5;
}

function formatPrice(value: number, decimals = decimalsFor(value)) {
    return value.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

function formatVolume(value: number) {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
    return value.toFixed(2);
}

function tick() {
    if (Platform.OS !== 'web') {
        Haptics.selectionAsync().catch(() => { });
    }
}

/**
 * Candles, volume, pan, pinch-zoom and crosshair come from lightweight-charts
 * (see components/chart). This file owns the native chrome around it: the
 * identity/price readout, the scrubbed OHLC legend and the timeframe pills.
 */
export default function PriceChart({ market }: PriceChartProps) {
    const [timeframe, setTimeframe] = useState<Timeframe>('1D');
    const [activeCandle, setActiveCandle] = useState<Candle | null>(null);
    const [range, setRange] = useState<ChartRange>({ bars: 0, moved: false });

    const chartRef = useRef<ChartHandle>(null);

    const isPositive = market.change.startsWith('+');
    const lastPrice = parsePrice(market.price);
    const priceDecimals = decimalsFor(lastPrice);

    const candles = useMemo(
        () => buildCandles(market.symbol, timeframe, lastPrice, HISTORY),
        [market.symbol, timeframe, lastPrice]
    );

    const handleCrosshair = useCallback((candle: Candle | null) => {
        // The chart only reports a change of candle, so every call is a step.
        if (candle) tick();
        setActiveCandle(candle);
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.plotArea}>
                <ChartHost
                    ref={chartRef}
                    candles={candles}
                    onCrosshair={handleCrosshair}
                    onRange={setRange}
                />

                {/* Floating readout: identity and price, or the scrubbed candle */}
                <View style={styles.overlay} pointerEvents="none">
                    {activeCandle ? (
                        <Animated.View entering={FadeIn.duration(120)} style={styles.ohlcBlock}>
                            <View style={styles.ohlcRow}>
                                {(
                                    [
                                        ['O', activeCandle.open],
                                        ['H', activeCandle.high],
                                        ['L', activeCandle.low],
                                        ['C', activeCandle.close],
                                    ] as const
                                ).map(([label, value]) => (
                                    <View key={label} style={styles.ohlcItem}>
                                        <Text style={styles.ohlcLabel}>{label}</Text>
                                        <Text
                                            style={[
                                                styles.ohlcValue,
                                                activeCandle.close >= activeCandle.open
                                                    ? styles.up
                                                    : styles.down,
                                            ]}
                                        >
                                            {formatPrice(value, priceDecimals)}
                                        </Text>
                                    </View>
                                ))}
                            </View>

                            <Text style={styles.ohlcMeta}>
                                Vol {formatVolume(activeCandle.volume)} ·{' '}
                                {(
                                    ((activeCandle.close - activeCandle.open) /
                                        activeCandle.open) *
                                    100
                                ).toFixed(2)}
                                %
                            </Text>
                        </Animated.View>
                    ) : (
                        <>
                            <View style={styles.identity}>
                                <Text style={styles.name}>{market.name}</Text>
                                <Text style={styles.pair}>{market.symbol}</Text>
                            </View>

                            <View style={styles.priceRow}>
                                <Text style={styles.price}>{market.price}</Text>
                                <Text
                                    style={[styles.change, isPositive ? styles.up : styles.down]}
                                >
                                    {market.change}
                                </Text>
                            </View>

                            <Text style={styles.subLabel}>
                                {timeframe} · {range.bars} bars · Vol {market.volume}
                            </Text>
                        </>
                    )}
                </View>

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

            <View style={styles.timeframes}>
                {TIMEFRAMES.map((frame) => {
                    const active = frame === timeframe;

                    return (
                        <Pressable
                            key={frame}
                            style={[styles.frame, active && styles.frameActive]}
                            onPress={() => setTimeframe(frame)}
                            accessibilityRole="button"
                        >
                            <Text style={[styles.frameText, active && styles.frameTextActive]}>
                                {frame}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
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
        top: 0,
        left: 0,
        gap: 2,
    },

    reset: {
        position: 'absolute',
        right: 70,
        bottom: 32,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
    },

    resetText: {
        color: Colors.textSecondary,
        fontSize: 11,
        fontWeight: '700',
    },

    identity: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
    },

    name: {
        color: Colors.textPrimary,
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.2,
    },

    pair: {
        color: Colors.textTertiary,
        fontSize: 11,
        fontWeight: '600',
    },

    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
    },

    price: {
        color: Colors.textPrimary,
        fontSize: 24,
        fontWeight: '300',
        letterSpacing: -0.5,
        fontVariant: ['tabular-nums'],
    },

    change: {
        fontSize: 13,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
    },

    subLabel: {
        color: Colors.textTertiary,
        fontSize: 11,
    },

    up: {
        color: Colors.chartUp,
    },

    down: {
        color: Colors.chartDown,
    },

    ohlcBlock: {
        height: 62,
        justifyContent: 'center',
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
        color: Colors.textTertiary,
        fontSize: 11,
        fontWeight: '600',
    },

    ohlcValue: {
        fontSize: 11,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },

    ohlcMeta: {
        color: Colors.textTertiary,
        fontSize: 10,
        fontVariant: ['tabular-nums'],
    },

    timeframes: {
        flexDirection: 'row',
        gap: 4,
        paddingTop: 6,
    },

    frame: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
    },

    frameActive: {
        backgroundColor: Colors.surfaceElevated,
    },

    frameText: {
        color: Colors.textTertiary,
        fontSize: 12,
        fontWeight: '600',
    },

    frameTextActive: {
        color: Colors.textPrimary,
        fontWeight: '700',
    },
});
