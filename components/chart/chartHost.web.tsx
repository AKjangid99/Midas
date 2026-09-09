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

import { Colors } from '@/theme/theme';

import {
    CANDLE_SERIES_OPTIONS,
    CHART_OPTIONS,
    CHART_THEME,
    DEFAULT_VISIBLE,
    RIGHT_OFFSET,
    VOLUME_SCALE_MARGINS,
    VOLUME_SERIES_OPTIONS,
} from './chartOptions';
import { ChartHandle, ChartHostProps, toChartCandles } from './types';


const ChartHost = forwardRef<ChartHandle, ChartHostProps>(function ChartHost(
    { candles, live, onCrosshair, onRange },
    ref
) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
    const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
    const quietUntilRef = useRef(0);
    const candlesRef = useRef(candles);
    candlesRef.current = candles;

    const onCrosshairRef = useRef(onCrosshair);
    onCrosshairRef.current = onCrosshair;

    const onRangeRef = useRef(onRange);
    onRangeRef.current = onRange;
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
    }, []);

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
        });

        chartRef.current = chart;
        candleSeriesRef.current = candleSeries;
        volumeSeriesRef.current = volumeSeries;

        return () => {
            chart.remove();
            chartRef.current = null;
            candleSeriesRef.current = null;
            volumeSeriesRef.current = null;
        };
    }, []);

    useEffect(() => {
        const candleSeries = candleSeriesRef.current;
        const volumeSeries = volumeSeriesRef.current;
        if (!candleSeries || !volumeSeries) return;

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

        resetView();
    }, [candles, resetView]);

    useEffect(() => {
        const candleSeries = candleSeriesRef.current;
        const volumeSeries = volumeSeriesRef.current;
        if (!candleSeries || !volumeSeries || !live) return;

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
    }, [live]);

    useImperativeHandle(ref, () => ({ fitContent: resetView }), [resetView]);

    return (
        <View style={styles.container}>
            <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
        </View>
    );
});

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
