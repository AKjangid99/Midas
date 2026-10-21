import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { Candle } from '@/lib/types';
import { Colors } from '@/theme/theme';

import { buildChartHtml } from './chartHtml';
import { ChartHandle, ChartHostProps, prependedCount, toChartCandles } from './types';

const ChartHost = forwardRef<ChartHandle, ChartHostProps>(function ChartHost(
    { candles, live, onCrosshair, onRange, onReachStart },
    ref
) {
    const webViewRef = useRef<WebView>(null);
    const [ready, setReady] = useState(false);

    const shownRef = useRef<Candle[]>([]);

    const html = useMemo(() => buildChartHtml(), []);

    useEffect(() => {
        if (!ready) return;

        const added = prependedCount(shownRef.current, candles);
        shownRef.current = candles;

        const script =
            added > 0
                ? `window.__chart.prepend(${JSON.stringify(toChartCandles(candles.slice(0, added)))}); true;`
                : `window.__chart.setData(${JSON.stringify(toChartCandles(candles))}); true;`;

        webViewRef.current?.injectJavaScript(script);
    }, [candles, ready]);

    useEffect(() => {
        if (!ready || !live) return;

        const [point] = toChartCandles([live]);
        webViewRef.current?.injectJavaScript(
            `window.__chart.update(${JSON.stringify(point)}); true;`
        );
    }, [live, ready]);

    useImperativeHandle(
        ref,
        () => ({
            fitContent: () => {
                webViewRef.current?.injectJavaScript(
                    'window.__chart.fitContent(); true;'
                );
            },
        }),
        []
    );

    const handleMessage = useCallback(
        (event: WebViewMessageEvent) => {
            let message: {
                type?: string;
                candle?: Candle | null;
                bars?: number;
                moved?: boolean;
            };

            try {
                message = JSON.parse(event.nativeEvent.data);
            } catch {
                return;
            }

            if (message.type === 'ready') {
                setReady(true);
                return;
            }

            if (message.type === 'crosshair') {
                const candle = message.candle;
                onCrosshair?.(
                    candle ? { ...candle, time: candle.time * 1000 } : null
                );
                return;
            }

            if (message.type === 'range') {
                onRange?.({
                    bars: message.bars ?? 0,
                    moved: message.moved ?? false,
                });
                return;
            }

            if (message.type === 'reachStart') {
                onReachStart?.();
            }
        },
        [onCrosshair, onRange, onReachStart]
    );

    return (
        <View style={styles.container}>
            <WebView
                ref={webViewRef}
                source={{ html }}
                onMessage={handleMessage}
                style={styles.webView}
                containerStyle={styles.webView}
                javaScriptEnabled
                scrollEnabled={false}
                bounces={false}
                overScrollMode="never"
                setSupportMultipleWindows={false}
                androidLayerType="hardware"
                textInteractionEnabled={false}
                automaticallyAdjustContentInsets={false}
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: Colors.background,
    },

    webView: {
        flex: 1,
        backgroundColor: Colors.background,
    },
});

export default ChartHost;
