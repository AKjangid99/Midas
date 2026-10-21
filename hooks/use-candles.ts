import { useCallback, useEffect, useRef, useState } from 'react';

import { getCandles } from '@/lib/api';
import { Candle, INTERVALS, Timeframe } from '@/lib/types';
import { subscribeTrades } from '@/lib/ws';

const HISTORY = 600;
const OLDER_PAGE = 300;
const FLUSH_MS = 250;


export function useCandles(symbol: string, timeframe: Timeframe) {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [live, setLive] = useState<Candle | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lastRef = useRef<Candle | null>(null);

  const candlesRef = useRef<Candle[]>([]);
  const loadingOlderRef = useRef(false);
  const reachedStartRef = useRef(false);
  const generationRef = useRef(0);

  const showCandles = (next: Candle[]) => {
    candlesRef.current = next;
    setCandles(next);
  };

  useEffect(() => {
    const { api, ms } = INTERVALS[timeframe];
    let cancelled = false;
    let loaded = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    generationRef.current += 1;
    loadingOlderRef.current = false;
    reachedStartRef.current = false;
    lastRef.current = null;
    showCandles([]);
    setLive(null);
    setError(null);

    const to = Date.now();

    getCandles(symbol, api, to - HISTORY * ms, to, HISTORY)
      .then((history) => {
        if (cancelled) return;

        lastRef.current = history[history.length - 1] ?? null;
        loaded = true;
        reachedStartRef.current = history.length === 0;
        showCandles(history);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load candles.');
      });

    const unsubscribe = subscribeTrades([symbol], (trade) => {
      if (!loaded || trade.symbol !== symbol) return;

      const bucket = Math.floor(trade.time / ms) * ms;
      const last = lastRef.current;

      if (last && bucket < last.time) return;

      lastRef.current =
        last && last.time === bucket
          ? {
            ...last,
            high: Math.max(last.high, trade.price),
            low: Math.min(last.low, trade.price),
            close: trade.price,
            volume: last.volume + trade.qty,
          }
          : {
            time: bucket,
            open: last?.close ?? trade.price,
            high: trade.price,
            low: trade.price,
            close: trade.price,
            volume: trade.qty,
          };

      timer ??= setTimeout(() => {
        timer = null;
        setLive(lastRef.current);
      }, FLUSH_MS);
    });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, [symbol, timeframe]);

  /** Fetches the page of candles just before the oldest one shown, and puts it in front. */
  const loadOlder = useCallback(() => {
    const oldest = candlesRef.current[0];
    if (!oldest || loadingOlderRef.current || reachedStartRef.current) return;

    const { api, ms } = INTERVALS[timeframe];
    const generation = generationRef.current;
    loadingOlderRef.current = true;

    getCandles(symbol, api, oldest.time - OLDER_PAGE * ms, oldest.time - 1, OLDER_PAGE)
      .then((page) => {
        if (generation !== generationRef.current) return;

        const older = page.filter((candle) => candle.time < oldest.time);

        // An empty page means the backend has nothing earlier: stop asking.
        if (older.length === 0) {
          reachedStartRef.current = true;
          return;
        }

        showCandles([...older, ...candlesRef.current]);
      })
      .catch(() => {
        // Leave the chart as it is; the next scroll to the edge retries.
      })
      .finally(() => {
        if (generation === generationRef.current) loadingOlderRef.current = false;
      });
  }, [symbol, timeframe]);

  return { candles, live, error, loadOlder };
}
