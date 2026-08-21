import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    LayoutChangeEvent,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, runOnJS } from 'react-native-reanimated';

import {
    buildCandles,
    Candle,
    parsePrice,
    Timeframe,
    TIMEFRAMES,
} from '@/data/mockCandles';
import { Market } from '@/data/markets';
import { Colors } from '@/theme/theme';

// Right-hand gutter for price labels, and the strip of dates below the plot.
const AXIS_WIDTH = 62;
const TIME_AXIS_HEIGHT = 24;

const GRID_LINES = 6;

// Volume shares the bottom of the price pane instead of getting its own box.
const VOLUME_FRACTION = 0.18;

// Fraction of a candle's horizontal slot taken up by its body.
const BODY_RATIO = 0.68;

// Deep history so there is somewhere to pan back to.
const HISTORY = 600;

// Zoom limits, in candles across the plot. The floor lets you count individual
// wicks; the ceiling is the whole series at once.
const MIN_VISIBLE = 6;
const MAX_VISIBLE = HISTORY;
const DEFAULT_VISIBLE = 55;

// How far past the newest candle the chart may be dragged, as a fraction of
// the window — the empty right margin every trading app leaves you.
const RIGHT_SLACK = 0.35;

// Zoomed far out, candles land on top of each other. Below this slot width we
// merge neighbours into higher-timeframe candles instead of drawing mush.
const MIN_SLOT_PX = 3;

// Price-axis zoom limits, as a multiple of the auto-fitted range.
const MIN_PRICE_ZOOM = 0.15;
const MAX_PRICE_ZOOM = 6;

// Flick momentum: fraction of velocity surviving each second.
const FRICTION = 0.0015;
const MOMENTUM_CUTOFF = 12;

type PriceChartProps = {
    market: Market;
};

type Viewport = {
    // Index of the leftmost visible candle. Fractional, so panning is smooth.
    start: number;
    // Candles across the plot. Fractional, so pinching is smooth.
    count: number;
};

// Auto-fit is the default; dragging the price axis switches to a manual scale.
type PriceScale = {
    zoom: number;
    // Vertical offset, in multiples of the auto-fitted range.
    offset: number;
};

const AUTO_SCALE: PriceScale = { zoom: 1, offset: 0 };

// A drawn candle: one raw candle when zoomed in, several merged when zoomed out.
type Bar = Candle & { index: number; span: number };

function clamp(value: number, low: number, high: number) {
    return Math.min(Math.max(value, low), high);
}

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

// Grid lines land on round numbers — 25,000 rather than 24,873.41.
function niceStep(rough: number) {
    if (rough <= 0 || !Number.isFinite(rough)) return 1;

    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const normalized = rough / magnitude;

    const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

    return step * magnitude;
}

// Zoomed-in windows span hours, zoomed-out ones span years — label to match.
function formatTime(time: number, spanMs: number) {
    const date = new Date(time);

    if (spanMs < 3 * 24 * 60 * 60 * 1000) {
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }

    if (spanMs < 300 * 24 * 60 * 60 * 1000) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

function formatStamp(time: number, spanMs: number) {
    const date = new Date(time);

    if (spanMs < 3 * 24 * 60 * 60 * 1000) {
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    }

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: '2-digit',
    });
}

function tick() {
    if (Platform.OS !== 'web') {
        Haptics.selectionAsync().catch(() => { });
    }
}

/**
 * Collapses `span` neighbouring candles into one bar: first open, last close,
 * extreme wicks, summed volume — exactly how a higher timeframe is built.
 * Buckets are aligned to absolute indices so bars do not shimmer while panning.
 */
function buildBars(
    candles: Candle[],
    from: number,
    to: number,
    span: number
): Bar[] {
    if (span <= 1) {
        const bars: Bar[] = [];

        for (let i = from; i < to; i += 1) {
            bars.push({ ...candles[i], index: i, span: 1 });
        }

        return bars;
    }

    const bars: Bar[] = [];
    const first = Math.floor(from / span) * span;

    for (let i = first; i < to; i += span) {
        const end = Math.min(i + span, candles.length);

        if (i >= end) break;

        let high = -Infinity;
        let low = Infinity;
        let volume = 0;

        for (let j = i; j < end; j += 1) {
            high = Math.max(high, candles[j].high);
            low = Math.min(low, candles[j].low);
            volume += candles[j].volume;
        }

        bars.push({
            time: candles[i].time,
            open: candles[i].open,
            close: candles[end - 1].close,
            high,
            low,
            volume,
            index: i,
            span: end - i,
        });
    }

    return bars;
}

export default function PriceChart({ market }: PriceChartProps) {
    const [timeframe, setTimeframe] = useState<Timeframe>('1D');
    const [size, setSize] = useState({ width: 0, height: 0 });

    // Candle under the finger while scrubbing; null means "show the latest".
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    // Where the crosshair sits vertically, in pixels, so it tracks the finger.
    const [activeY, setActiveY] = useState(0);

    const lastPrice = parsePrice(market.price);
    const isPositive = market.change.startsWith('+');

    const candles = useMemo(
        () => buildCandles(market.symbol, timeframe, lastPrice, HISTORY),
        [market.symbol, timeframe, lastPrice]
    );

    const [viewport, setViewport] = useState<Viewport>({
        start: HISTORY - DEFAULT_VISIBLE,
        count: DEFAULT_VISIBLE,
    });

    const [priceScale, setPriceScale] = useState<PriceScale>(AUTO_SCALE);

    // Gestures read live values without being rebuilt on every frame.
    const viewportRef = useRef(viewport);
    viewportRef.current = viewport;

    const priceScaleRef = useRef(priceScale);
    priceScaleRef.current = priceScale;

    // Where the scales sat when the current gesture began.
    const panStart = useRef({ viewport, priceScale });

    const plotWidth = Math.max(size.width - AXIS_WIDTH, 0);
    const plotHeight = Math.max(size.height - TIME_AXIS_HEIGHT, 0);

    const plotWidthRef = useRef(plotWidth);
    plotWidthRef.current = plotWidth;

    const plotHeightRef = useRef(plotHeight);
    plotHeightRef.current = plotHeight;

    const momentum = useRef<number | null>(null);

    const stopMomentum = useCallback(() => {
        if (momentum.current !== null) {
            cancelAnimationFrame(momentum.current);
            momentum.current = null;
        }
    }, []);

    useEffect(() => stopMomentum, [stopMomentum]);

    const clampStart = useCallback(
        (start: number, count: number) =>
            clamp(
                start,
                -count * RIGHT_SLACK,
                Math.max(HISTORY - count * (1 - RIGHT_SLACK), -count * RIGHT_SLACK)
            ),
        []
    );

    const commit = useCallback(
        (next: Viewport) => {
            const count = clamp(next.count, MIN_VISIBLE, MAX_VISIBLE);
            setViewport({ count, start: clampStart(next.start, count) });
        },
        [clampStart]
    );

    const resetAll = useCallback(() => {
        stopMomentum();
        setViewport({ start: HISTORY - DEFAULT_VISIBLE, count: DEFAULT_VISIBLE });
        setPriceScale(AUTO_SCALE);
    }, [stopMomentum]);

    // Snap back to the live edge whenever the series is replaced.
    useEffect(() => {
        stopMomentum();
        setViewport((current) => ({
            count: current.count,
            start: HISTORY - current.count,
        }));
        setPriceScale(AUTO_SCALE);
        setActiveIndex(null);
    }, [market.symbol, timeframe, stopMomentum]);

    const beginGesture = useCallback(() => {
        stopMomentum();
        panStart.current = {
            viewport: viewportRef.current,
            priceScale: priceScaleRef.current,
        };
    }, [stopMomentum]);

    // Horizontal drag walks through time; vertical drag slides the price scale.
    const panBy = useCallback(
        (dx: number, dy: number) => {
            const { viewport: from, priceScale: scaleFrom } = panStart.current;

            if (plotWidthRef.current <= 0 || plotHeightRef.current <= 0) return;

            const slotWidth = plotWidthRef.current / from.count;
            commit({ count: from.count, start: from.start - dx / slotWidth });

            if (Math.abs(dy) > 0.5) {
                setPriceScale({
                    zoom: scaleFrom.zoom,
                    offset:
                        scaleFrom.offset + (dy / plotHeightRef.current) * scaleFrom.zoom,
                });
            }
        },
        [commit]
    );

    // A flick keeps gliding, then eases to a stop against friction.
    const flick = useCallback(
        (velocityX: number) => {
            if (Math.abs(velocityX) < 80) return;

            let velocity = velocityX;
            let previous = Date.now();

            const step = () => {
                const now = Date.now();
                const dt = Math.min((now - previous) / 1000, 0.05);
                previous = now;

                velocity *= FRICTION ** dt;

                if (Math.abs(velocity) < MOMENTUM_CUTOFF || plotWidthRef.current <= 0) {
                    momentum.current = null;
                    return;
                }

                const { start, count } = viewportRef.current;
                const slotWidth = plotWidthRef.current / count;
                const next = clampStart(start - (velocity * dt) / slotWidth, count);

                // Hit an edge — nothing left to glide into.
                if (next === start) {
                    momentum.current = null;
                    return;
                }

                setViewport({ count, start: next });
                momentum.current = requestAnimationFrame(step);
            };

            momentum.current = requestAnimationFrame(step);
        },
        [clampStart]
    );

    // Pinch keeps the candle under the focal point pinned in place.
    const zoomBy = useCallback(
        (scale: number, focalX: number) => {
            const { viewport: from } = panStart.current;

            if (plotWidthRef.current <= 0) return;

            const count = clamp(from.count / scale, MIN_VISIBLE, MAX_VISIBLE);
            const ratio = clamp(focalX / plotWidthRef.current, 0, 1);
            const anchor = from.start + ratio * from.count;

            commit({ count, start: anchor - ratio * count });
        },
        [commit]
    );

    // Dragging the time axis stretches or squeezes time, anchored on the right.
    const zoomTimeAxis = useCallback(
        (dx: number) => {
            const { viewport: from } = panStart.current;

            if (plotWidthRef.current <= 0) return;

            const factor = clamp(1 - dx / plotWidthRef.current, 0.2, 5);
            const count = clamp(from.count * factor, MIN_VISIBLE, MAX_VISIBLE);
            const right = from.start + from.count;

            commit({ count, start: right - count });
        },
        [commit]
    );

    // Dragging the price axis stretches or squeezes price, anchored on centre.
    const zoomPriceAxis = useCallback((dy: number) => {
        const { priceScale: from } = panStart.current;

        if (plotHeightRef.current <= 0) return;

        const factor = clamp(1 + dy / plotHeightRef.current, 0.2, 5);

        setPriceScale({
            zoom: clamp(from.zoom * factor, MIN_PRICE_ZOOM, MAX_PRICE_ZOOM),
            offset: from.offset,
        });
    }, []);

    const selectAt = useCallback((x: number, y: number) => {
        const { start, count } = viewportRef.current;

        if (plotWidthRef.current <= 0) return;

        const slotWidth = plotWidthRef.current / count;
        const index = Math.floor(start + x / slotWidth);

        setActiveIndex(clamp(index, 0, HISTORY - 1));
        setActiveY(clamp(y, 0, plotHeightRef.current));
    }, []);

    const openCrosshair = useCallback(
        (x: number, y: number) => {
            stopMomentum();
            tick();
            selectAt(x, y);
        },
        [selectAt, stopMomentum]
    );

    const handleLayout = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
    };

    const plotGesture = useMemo(() => {
        // One finger drags the chart: sideways through time, up/down through price.
        const pan = Gesture.Pan()
            .maxPointers(1)
            .minDistance(4)
            .onBegin(() => {
                runOnJS(beginGesture)();
            })
            .onUpdate((event) => {
                runOnJS(panBy)(event.translationX, event.translationY);
            })
            .onEnd((event) => {
                runOnJS(flick)(event.velocityX);
            });

        // Two fingers zoom the time axis.
        const pinch = Gesture.Pinch()
            .onBegin(() => {
                runOnJS(beginGesture)();
            })
            .onUpdate((event) => {
                runOnJS(zoomBy)(event.scale, event.focalX);
            });

        // Press and hold, then drag, for the crosshair readout.
        const crosshair = Gesture.Pan()
            .activateAfterLongPress(200)
            .onStart((event) => {
                runOnJS(openCrosshair)(event.x, event.y);
            })
            .onUpdate((event) => {
                runOnJS(selectAt)(event.x, event.y);
            })
            .onFinalize(() => {
                runOnJS(setActiveIndex)(null);
            });

        const doubleTap = Gesture.Tap()
            .numberOfTaps(2)
            .maxDuration(260)
            .onEnd(() => {
                runOnJS(resetAll)();
            });

        return Gesture.Exclusive(
            doubleTap,
            crosshair,
            Gesture.Simultaneous(pan, pinch)
        );
    }, [beginGesture, panBy, flick, zoomBy, openCrosshair, selectAt, resetAll]);

    const timeAxisGesture = useMemo(
        () =>
            Gesture.Exclusive(
                Gesture.Tap()
                    .numberOfTaps(2)
                    .onEnd(() => {
                        runOnJS(resetAll)();
                    }),
                Gesture.Pan()
                    .onBegin(() => {
                        runOnJS(beginGesture)();
                    })
                    .onUpdate((event) => {
                        runOnJS(zoomTimeAxis)(event.translationX);
                    })
            ),
        [beginGesture, zoomTimeAxis, resetAll]
    );

    const priceAxisGesture = useMemo(
        () =>
            Gesture.Exclusive(
                Gesture.Tap()
                    .numberOfTaps(2)
                    .onEnd(() => {
                        runOnJS(setPriceScale)(AUTO_SCALE);
                    }),
                Gesture.Pan()
                    .onBegin(() => {
                        runOnJS(beginGesture)();
                    })
                    .onUpdate((event) => {
                        runOnJS(zoomPriceAxis)(event.translationY);
                    })
            ),
        [beginGesture, zoomPriceAxis]
    );

    // Only what is inside the window gets laid out, merged down to bars that
    // are at least MIN_SLOT_PX wide.
    const firstVisible = Math.max(Math.floor(viewport.start), 0);
    const lastVisible = Math.min(Math.ceil(viewport.start + viewport.count), HISTORY);

    const slotPx = plotWidth > 0 ? plotWidth / viewport.count : 0;
    const groupSpan =
        slotPx > 0 && slotPx < MIN_SLOT_PX ? Math.ceil(MIN_SLOT_PX / slotPx) : 1;

    const bars = useMemo(
        () => buildBars(candles, firstVisible, lastVisible, groupSpan),
        [candles, firstVisible, lastVisible, groupSpan]
    );

    // Price scale follows the window — auto-fitted, then adjusted by the axis.
    const { min, max, maxVolume, tickStep } = useMemo(() => {
        if (bars.length === 0) {
            return { min: 0, max: 1, maxVolume: 1, tickStep: 1 };
        }

        let low = Infinity;
        let high = -Infinity;
        let volume = 0;

        for (const bar of bars) {
            low = Math.min(low, bar.low);
            high = Math.max(high, bar.high);
            volume = Math.max(volume, bar.volume);
        }

        // Breathing room so wicks never touch the plot edges, and so the
        // volume bars have somewhere to sit.
        const padding = (high - low) * 0.08 || high * 0.02;

        const autoMin = low - padding;
        const autoMax = high + padding;
        const autoRange = autoMax - autoMin || 1;

        const center = (autoMin + autoMax) / 2 + priceScale.offset * autoRange;
        const half = (autoRange / 2) * priceScale.zoom;

        return {
            min: center - half,
            max: center + half,
            maxVolume: volume || 1,
            tickStep: niceStep((half * 2) / (GRID_LINES - 1)),
        };
    }, [bars, priceScale]);

    const volumeHeight = plotHeight * VOLUME_FRACTION;

    const range = max - min || 1;
    const slot = slotPx * groupSpan;
    const bodyWidth = Math.max(slot * BODY_RATIO, 1);

    const toY = (price: number) => ((max - price) / range) * plotHeight;
    const toX = (index: number) => (index - viewport.start) * slotPx;

    const priceAt = (y: number) => max - (y / (plotHeight || 1)) * range;

    const activeCandle = activeIndex === null ? null : candles[activeIndex];
    const lastCandle = candles[HISTORY - 1];
    const lastUp = lastCandle.close >= lastCandle.open;
    const lastY = toY(lastPrice);
    const lastVisibleOnScreen = lastY >= 0 && lastY <= plotHeight;

    const priceDecimals = decimalsFor(lastPrice);

    // Round-number grid lines, generated from the visible range.
    const gridPrices = useMemo(() => {
        const values: number[] = [];
        const first = Math.ceil(min / tickStep) * tickStep;

        for (let price = first; price <= max; price += tickStep) {
            values.push(price);
            if (values.length > 12) break;
        }

        return values;
    }, [min, max, tickStep]);

    // Evenly spaced date stamps across whatever slice is on screen.
    const timeTicks = useMemo(() => {
        if (bars.length === 0) return [];

        const span = Math.abs(
            (bars[bars.length - 1].time - bars[0].time) || 1
        );

        const wanted = clamp(Math.floor(plotWidth / 90), 2, 5);
        const stride = Math.max(Math.floor(bars.length / wanted), 1);

        const ticks: { key: number; label: string; x: number }[] = [];

        for (let i = Math.floor(stride / 2); i < bars.length; i += stride) {
            const bar = bars[i];
            ticks.push({
                key: bar.time,
                label: formatTime(bar.time, span),
                x: toX(bar.index) + (bar.span * slotPx) / 2,
            });
        }

        return ticks;
        // toX depends on the viewport, which changes with every frame of a pan.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bars, plotWidth, slotPx, viewport.start]);

    const visibleSpan =
        bars.length > 1 ? bars[bars.length - 1].time - bars[0].time : 0;

    const priceManual = priceScale.zoom !== 1 || priceScale.offset !== 0;

    const modified =
        Math.abs(viewport.count - DEFAULT_VISIBLE) > 0.5 ||
        Math.abs(viewport.start + viewport.count - HISTORY) > 0.5 ||
        priceManual;

    const crosshairX =
        activeIndex === null ? 0 : toX(activeIndex) + slotPx / 2;

    return (
        <View style={styles.container}>
            <View style={styles.plotArea} onLayout={handleLayout}>
                <GestureDetector gesture={plotGesture}>
                    <View style={styles.plot}>
                        {/* Grid */}
                        {plotHeight > 0 &&
                            gridPrices.map((price) => (
                                <View
                                    key={price}
                                    style={[styles.gridLine, { top: toY(price) }]}
                                />
                            ))}

                        {/* Volume, sunk into the bottom of the pane */}
                        {slot > 0 &&
                            bars.map((bar) => (
                                <View
                                    key={`v-${bar.time}`}
                                    style={[
                                        styles.volumeBar,
                                        {
                                            left: toX(bar.index) + (slot - bodyWidth) / 2,
                                            width: bodyWidth,
                                            height: Math.max(
                                                (bar.volume / maxVolume) * volumeHeight,
                                                1
                                            ),
                                            backgroundColor:
                                                bar.close >= bar.open
                                                    ? Colors.chartUp
                                                    : Colors.chartDown,
                                        },
                                    ]}
                                />
                            ))}

                        {/* Candles — refade whenever the series changes */}
                        {slot > 0 && (
                            <Animated.View
                                key={`${market.symbol}-${timeframe}`}
                                style={StyleSheet.absoluteFill}
                                entering={FadeIn.duration(240)}
                            >
                                {bars.map((bar) => {
                                    const up = bar.close >= bar.open;
                                    const color = up ? Colors.chartUp : Colors.chartDown;

                                    const bodyTop = toY(Math.max(bar.open, bar.close));
                                    const bodyBottom = toY(Math.min(bar.open, bar.close));

                                    return (
                                        <View
                                            key={bar.time}
                                            style={[
                                                styles.slot,
                                                { left: toX(bar.index), width: slot },
                                            ]}
                                        >
                                            <View
                                                style={[
                                                    styles.wick,
                                                    {
                                                        top: toY(bar.high),
                                                        height: Math.max(
                                                            toY(bar.low) - toY(bar.high),
                                                            1
                                                        ),
                                                        backgroundColor: color,
                                                    },
                                                ]}
                                            />

                                            <View
                                                style={[
                                                    styles.body,
                                                    {
                                                        top: bodyTop,
                                                        height: Math.max(bodyBottom - bodyTop, 1.5),
                                                        width: bodyWidth,
                                                        marginLeft: -bodyWidth / 2,
                                                        backgroundColor: color,
                                                    },
                                                ]}
                                            />
                                        </View>
                                    );
                                })}
                            </Animated.View>
                        )}

                        {/* Last price level */}
                        {lastVisibleOnScreen && (
                            <View
                                style={[
                                    styles.lastPriceLine,
                                    {
                                        top: lastY,
                                        borderColor: lastUp ? Colors.chartUp : Colors.chartDown,
                                    },
                                ]}
                            />
                        )}

                        {/* Crosshair — follows the finger, snapped to a candle in X */}
                        {activeCandle && slotPx > 0 && (
                            <>
                                <View style={[styles.crosshairX, { left: crosshairX }]} />
                                <View style={[styles.crosshairY, { top: activeY }]} />
                                <View
                                    style={[
                                        styles.crosshairDot,
                                        { left: crosshairX - 3, top: activeY - 3 },
                                    ]}
                                />
                            </>
                        )}
                    </View>
                </GestureDetector>

                {/* Price axis — drag to stretch, double tap to auto-fit */}
                <GestureDetector gesture={priceAxisGesture}>
                    <View style={styles.axis}>
                        {plotHeight > 0 &&
                            gridPrices.map((price) => (
                                <Text
                                    key={price}
                                    style={[styles.axisLabel, { top: toY(price) - 7 }]}
                                >
                                    {formatPrice(price, priceDecimals)}
                                </Text>
                            ))}

                        {lastVisibleOnScreen && (
                            <View
                                style={[
                                    styles.priceTag,
                                    {
                                        top: lastY - 11,
                                        backgroundColor: lastUp ? Colors.chartUp : Colors.chartDown,
                                    },
                                ]}
                            >
                                <Text style={styles.priceTagText}>
                                    {formatPrice(lastPrice, priceDecimals)}
                                </Text>
                            </View>
                        )}

                        {activeCandle && plotHeight > 0 && (
                            <View style={[styles.crosshairTag, { top: activeY - 11 }]}>
                                <Text style={styles.priceTagText}>
                                    {formatPrice(priceAt(activeY), priceDecimals)}
                                </Text>
                            </View>
                        )}

                        {priceManual && (
                            <Text style={styles.axisHint}>manual</Text>
                        )}
                    </View>
                </GestureDetector>

                {/* Time axis — drag sideways to zoom, double tap to reset */}
                <GestureDetector gesture={timeAxisGesture}>
                    <View style={styles.timeAxis}>
                        {timeTicks.map((tickMark) => (
                            <Text
                                key={tickMark.key}
                                numberOfLines={1}
                                style={[styles.timeLabel, { left: tickMark.x - 40 }]}
                            >
                                {tickMark.label}
                            </Text>
                        ))}

                        {activeCandle && (
                            <View
                                style={[styles.timeTag, { left: clamp(crosshairX - 46, 0, Math.max(plotWidth - 92, 0)) }]}
                            >
                                <Text style={styles.timeTagText} numberOfLines={1}>
                                    {formatStamp(activeCandle.time, visibleSpan)}
                                </Text>
                            </View>
                        )}
                    </View>
                </GestureDetector>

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
                                {timeframe}
                                {groupSpan > 1 ? ` ×${groupSpan}` : ''} · {Math.round(viewport.count)}{' '}
                                bars · Vol {market.volume}
                            </Text>
                        </>
                    )}
                </View>

                {/* Escape hatch back to the live edge once you have wandered off */}
                {modified && (
                    <Pressable
                        style={styles.reset}
                        onPress={resetAll}
                        accessibilityRole="button"
                        accessibilityLabel="Reset chart scale"
                    >
                        <Text style={styles.resetText}>Auto</Text>
                    </Pressable>
                )}
            </View>

            {/* Timeframe selector */}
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

    plot: {
        ...StyleSheet.absoluteFillObject,
        right: AXIS_WIDTH,
        bottom: TIME_AXIS_HEIGHT,
        overflow: 'hidden',
    },

    gridLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: StyleSheet.hairlineWidth,
        backgroundColor: Colors.chartGrid,
    },

    slot: {
        position: 'absolute',
        top: 0,
        bottom: 0,
    },

    wick: {
        position: 'absolute',
        left: '50%',
        width: 1,
        marginLeft: -0.5,
    },

    body: {
        position: 'absolute',
        left: '50%',
        borderRadius: 1,
    },

    volumeBar: {
        position: 'absolute',
        bottom: 0,
        opacity: 0.3,
        borderRadius: 1,
    },

    lastPriceLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        borderTopWidth: 1,
        borderStyle: 'dashed',
        opacity: 0.7,
    },

    crosshairX: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: StyleSheet.hairlineWidth,
        backgroundColor: Colors.textSecondary,
    },

    crosshairY: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: StyleSheet.hairlineWidth,
        backgroundColor: Colors.textSecondary,
    },

    crosshairDot: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.textPrimary,
    },

    axis: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: TIME_AXIS_HEIGHT,
        width: AXIS_WIDTH,
    },

    axisLabel: {
        position: 'absolute',
        right: 0,
        color: Colors.textTertiary,
        fontSize: 10,
        fontVariant: ['tabular-nums'],
    },

    axisHint: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        color: Colors.textTertiary,
        fontSize: 9,
        fontWeight: '600',
        opacity: 0.7,
    },

    priceTag: {
        position: 'absolute',
        right: 0,
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
    },

    crosshairTag: {
        position: 'absolute',
        right: 0,
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
    },

    priceTagText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },

    timeAxis: {
        position: 'absolute',
        left: 0,
        right: AXIS_WIDTH,
        bottom: 0,
        height: TIME_AXIS_HEIGHT,
        justifyContent: 'center',
    },

    timeLabel: {
        position: 'absolute',
        width: 80,
        textAlign: 'center',
        color: Colors.textTertiary,
        fontSize: 10,
    },

    timeTag: {
        position: 'absolute',
        width: 92,
        alignItems: 'center',
        paddingVertical: 3,
        borderRadius: 4,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
    },

    timeTagText: {
        color: Colors.textPrimary,
        fontSize: 10,
        fontWeight: '600',
    },

    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        gap: 2,
    },

    reset: {
        position: 'absolute',
        right: AXIS_WIDTH + 8,
        bottom: TIME_AXIS_HEIGHT + 8,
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
