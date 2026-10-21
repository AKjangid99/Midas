import { Maximize2, X, type LucideIcon } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ChartHost from '@/components/chart/chartHost';
import { ChartHandle, ChartRange } from '@/components/chart/types';
import CoinAvatar from '@/components/ui/coinAvatar';
import Icon from '@/components/ui/icon';
import { useToast } from '@/contexts/toast';
import { useCandles } from '@/hooks/use-candles';
import {
    baseAsset,
    formatChange,
    formatCompact,
    formatPrice,
    marketChange,
    perpLabel,
    priceDecimals,
} from '@/lib/format';
import { selectionFeedback, tapFeedback } from '@/lib/haptics';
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


export default function PriceChart({ market }: PriceChartProps) {
    const [timeframe, setTimeframe] = useState<Timeframe>('1D');
    const [fullscreen, setFullscreen] = useState(false);

    const insets = useSafeAreaInsets();

    const { candles, live, error, loadOlder } = useCandles(market.symbol, timeframe);
    const decimals = priceDecimals(market.price);

    const toast = useToast();
    useEffect(() => {
        if (error) toast.show({ variant: 'error', title: "Couldn't load the chart", detail: error });
    }, [error, toast]);

    const openFullscreen = () => {
        tapFeedback();
        setFullscreen(true);
    };

    return (
        <View style={styles.container}>
            <ChartToolbar
                timeframe={timeframe}
                onTimeframeChange={setTimeframe}
                action={
                    <ToolbarButton
                        icon={Maximize2}
                        label="Open full-screen chart"
                        onPress={openFullscreen}
                    />
                }
            />

            <ChartPanel candles={candles} live={live} decimals={decimals} onLoadOlder={loadOlder} />

            <Modal
                visible={fullscreen}
                animationType="fade"
                onRequestClose={() => setFullscreen(false)}
                statusBarTranslucent
            >
                <View
                    style={[
                        styles.fullscreen,
                        { paddingTop: insets.top, paddingBottom: insets.bottom },
                    ]}
                >
                    <FullscreenHeader market={market} onClose={() => setFullscreen(false)} />

                    <ChartToolbar timeframe={timeframe} onTimeframeChange={setTimeframe} />
                    <ChartPanel candles={candles} live={live} decimals={decimals} onLoadOlder={loadOlder} />
                </View>
            </Modal>
        </View>
    );
}

type FullscreenHeaderProps = {
    market: Market;
    onClose: () => void;
};


function FullscreenHeader({ market, onClose }: FullscreenHeaderProps) {
    const change = marketChange(market);
    const trendColor = change >= 0 ? Colors.positive : Colors.negative;

    return (
        <View style={styles.fullscreenHeader}>
            <View style={styles.fullscreenTopRow}>
                <CoinAvatar symbol={baseAsset(market.symbol)} size={24} />
                <Text style={styles.fullscreenTitle}>{perpLabel(market.symbol)}</Text>
                <Text style={styles.fullscreenPrice}>{formatPrice(market.price)}</Text>
                <Text style={[styles.fullscreenChange, { color: trendColor }]}>
                    {formatChange(change)}
                </Text>

                <View style={styles.spacer} />

                <ToolbarButton icon={X} label="Close full-screen chart" onPress={onClose} />
            </View>

            <View style={styles.fullscreenStats}>
                <HeaderStat label="H" value={formatPrice(market.high)} />
                <HeaderStat label="L" value={formatPrice(market.low)} />
                <HeaderStat label="Vol" value={formatCompact(market.volume)} />
                <Text style={styles.fullscreenStatLabel}>24h</Text>
            </View>
        </View>
    );
}

function HeaderStat({ label, value }: { label: string; value: string }) {
    return (
        <Text style={styles.fullscreenStatLabel}>
            {label} <Text style={styles.fullscreenStatValue}>{value}</Text>
        </Text>
    );
}

type ChartPanelProps = {
    candles: Candle[];
    live: Candle | null;
    decimals: number;
    onLoadOlder: () => void;
};

function ChartPanel({ candles, live, decimals, onLoadOlder }: ChartPanelProps) {
    const [activeCandle, setActiveCandle] = useState<Candle | null>(null);
    const [range, setRange] = useState<ChartRange>({ bars: 0, moved: false });
    const chartRef = useRef<ChartHandle>(null);

    const handleCrosshair = useCallback((candle: Candle | null) => {
        // The chart only reports a change of candle, so every call is a step.
        if (candle) selectionFeedback();
        setActiveCandle(candle);
    }, []);

    return (
        <View style={styles.plotArea}>
            <ChartHost
                ref={chartRef}
                candles={candles}
                live={live}
                onCrosshair={handleCrosshair}
                onRange={setRange}
                onReachStart={onLoadOlder}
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
    );
}

type ChartToolbarProps = {
    timeframe: Timeframe;
    onTimeframeChange: (timeframe: Timeframe) => void;
    action?: ReactNode;
};

function ChartToolbar({ timeframe, onTimeframeChange, action }: ChartToolbarProps) {
    return (
        <View style={styles.toolbar}>
            <View style={styles.timeframes}>
                {TIMEFRAMES.map((frame) => {
                    const active = frame === timeframe;

                    return (
                        <Pressable
                            key={frame}
                            style={[styles.frame, active && styles.frameActive]}
                            onPress={() => {
                                selectionFeedback();
                                onTimeframeChange(frame);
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

            {action}
        </View>
    );
}

type ToolbarButtonProps = {
    icon: LucideIcon;
    label: string;
    onPress: () => void;
};

function ToolbarButton({ icon, label, onPress }: ToolbarButtonProps) {
    return (
        <Pressable
            style={({ pressed }) => [styles.toolbarButton, pressed && styles.toolbarButtonPressed]}
            onPress={onPress}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={label}
        >
            <Icon icon={icon} size={18} color={Colors.textSecondary} />
        </Pressable>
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

    toolbar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Space.lg,
        paddingVertical: Space.sm,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.border,
    },

    timeframes: {
        flexDirection: 'row',
        gap: Space.xs,
    },

    toolbarButton: {
        padding: Space.xs + 2,
        borderRadius: Radius.sm,
    },

    toolbarButtonPressed: {
        backgroundColor: Colors.surface3,
    },

    fullscreen: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    fullscreenHeader: {
        gap: Space.xs + 2,
        paddingLeft: Space.xl,
        paddingRight: Space.md,
        paddingTop: Space.xs,
        paddingBottom: Space.md,
    },

    fullscreenTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm,
    },

    fullscreenTitle: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    fullscreenPrice: {
        ...Type.bodyLg,
        marginLeft: Space.xs,
        color: Colors.textPrimary,
    },

    fullscreenChange: {
        ...Type.smallMedium,
    },

    spacer: {
        flex: 1,
    },

    fullscreenStats: {
        flexDirection: 'row',
        gap: Space.lg,
    },

    fullscreenStatLabel: {
        ...Type.mono,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    fullscreenStatValue: {
        color: Colors.textSecondary,
    },

    frame: {
        paddingHorizontal: 8,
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
