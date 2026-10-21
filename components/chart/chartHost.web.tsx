import {
    CandlestickSeries,
    createChart,
    HistogramSeries,
    IChartApi,
    ISeriesApi,
    UTCTimestamp,
} from 'lightweight-charts';
import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';
import { StyleSheet, View } from 'react-native';

import { Candle } from '@/lib/types';
import { Colors } from '@/theme/theme';

import {
    CANDLE_SERIES_OPTIONS,
    CHART_OPTIONS,
    CHART_THEME,
    DEFAULT_VISIBLE,
    LOAD_OLDER_WITHIN,
    RIGHT_OFFSET,
    VOLUME_SCALE_MARGINS,
    VOLUME_SERIES_OPTIONS,
} from './chartOptions';
import { ChartHandle, ChartHostProps, prependedCount, toChartCandles } from './types';


const ChartHost = forwardRef<ChartHandle, ChartHostProps>(function ChartHost(
    { candles, live, onCrosshair, onRange, onReachStart },
    ref
) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
    const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
    const quietUntilRef = useRef(0);
    const candlesRef = useRef(candles);
    candlesRef.current = candles;

    const liveRef = useRef(live);
    liveRef.current = live;

    const onCrosshairRef = useRef(onCrosshair);
    onCrosshairRef.current = onCrosshair;

    const onRangeRef = useRef(onRange);
    onRangeRef.current = onRange;

    const onReachStartRef = useRef(onReachStart);
    onReachStartRef.current = onReachStart;

    const shownRef = useRef<Candle[]>([]);

    const checkStart = useCallback(() => {
        const range = chartRef.current?.timeScale().getVisibleLogicalRange();
        if (range && range.from < LOAD_OLDER_WITHIN) onReachStartRef.current?.();
    }, []);

    const resetView = useCallback(() => {
        const chart = chartRef.current;
        if (!chart) return;

        quietUntilRef.current = Date.now() + 250;

        const last = candlesRef.current.length;

        chart.timeScale().setVisibleLogicalRange({
            from: Math.max(last - DEFAULT_VISIBLE, 0),
            to: last + RIGHT_OFFSET,
        });

        chart.priceScale('right').applyOptions({ autoScale: true });

        onRangeRef.current?.({ bars: visibleBars(chart), moved: false });
        checkStart();
    }, [checkStart]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const chart = createChart(container, CHART_OPTIONS);

        const candleSeries = chart.addSeries(
            CandlestickSeries,
            CANDLE_SERIES_OPTIONS
        );

        const volumeSeries = chart.addSeries(
            HistogramSeries,
            VOLUME_SERIES_OPTIONS
        );

        volumeSeries
            .priceScale()
            .applyOptions({ scaleMargins: VOLUME_SCALE_MARGINS });

        let lastReported: number | null | undefined;

        chart.subscribeCrosshairMove((param) => {
            const seconds = param.time as UTCTimestamp | undefined;

            const match =
                seconds === undefined
                    ? undefined
                    : candlesRef.current.find(
                        (candle) => Math.floor(candle.time / 1000) === seconds
                    );

            const key = match ? match.time : null;
            if (key === lastReported) return;
            lastReported = key;

            onCrosshairRef.current?.(match ?? null);
        });

        chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
            if (Date.now() < quietUntilRef.current) return;

            onRangeRef.current?.({ bars: visibleBars(chart), moved: true });
            checkStart();
        });

        chartRef.current = chart;
        candleSeriesRef.current = candleSeries;
        volumeSeriesRef.current = volumeSeries;

        return () => {
            chart.remove();
            shownRef.current = [];
            chartRef.current = null;
            candleSeriesRef.current = null;
            volumeSeriesRef.current = null;
        };
    }, [checkStart]);

    useEffect(() => {
        const chart = chartRef.current;
        const candleSeries = candleSeriesRef.current;
        const volumeSeries = volumeSeriesRef.current;
        if (!chart || !candleSeries || !volumeSeries) return;

        const added = prependedCount(shownRef.current, candles);
        shownRef.current = candles;

        const range = added > 0 ? chart.timeScale().getVisibleLogicalRange() : null;
        if (added > 0) quietUntilRef.current = Date.now() + 250;

        const points = toChartCandles(candles);

        candleSeries.setData(
            points.map((point) => ({
                ...point,
                time: point.time as UTCTimestamp,
            }))
        );

        volumeSeries.setData(
            points.map((point) => ({
                time: point.time as UTCTimestamp,
                value: point.volume,
                color:
                    point.close >= point.open
                        ? `${CHART_THEME.up}55`
                        : `${CHART_THEME.down}55`,
            }))
        );

        if (added === 0) {
            resetView();
            return;
        }

        if (liveRef.current) showLive(candleSeries, volumeSeries, liveRef.current);

        if (range) {
            chart.timeScale().setVisibleLogicalRange({
                from: range.from + added,
                to: range.to + added,
            });
        }

        checkStart();
    }, [candles, resetView, checkStart]);

    useEffect(() => {
        const candleSeries = candleSeriesRef.current;
        const volumeSeries = volumeSeriesRef.current;
        if (!candleSeries || !volumeSeries || !live) return;

        showLive(candleSeries, volumeSeries, live);
    }, [live]);

    useImperativeHandle(ref, () => ({ fitContent: resetView }), [resetView]);

    return (
        <View style={styles.container}>
            <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
        </View>
    );
});

function showLive(
    candleSeries: ISeriesApi<'Candlestick'>,
    volumeSeries: ISeriesApi<'Histogram'>,
    live: Candle
) {
    const [point] = toChartCandles([live]);
    const time = point.time as UTCTimestamp;

    candleSeries.update({ ...point, time });
    volumeSeries.update({
        time,
        value: point.volume,
        color:
            point.close >= point.open
                ? `${CHART_THEME.up}55`
                : `${CHART_THEME.down}55`,
    });
}

function visibleBars(chart: IChartApi) {
    const range = chart.timeScale().getVisibleLogicalRange();
    return range ? Math.round(range.to - range.from) : 0;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: Colors.background,
    },
});

export default ChartHost;
