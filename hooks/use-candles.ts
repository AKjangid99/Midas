import { useEffect, useRef, useState } from 'react';

import { getCandles } from '@/lib/api';
import { Candle, INTERVALS, Timeframe } from '@/lib/types';
import { subscribeTrades } from '@/lib/ws';

// Deep history so there is somewhere to pan back to.
const HISTORY = 600;
// Trades can arrive far faster than the chart needs to repaint.
const FLUSH_MS = 250;

/**
 * History comes from /candles once. Live trades are folded into the newest
 * candle and exposed as `live`, so the chart can update in place instead of
 * being reloaded (and rescaled) on every trade.
 */
export function useCandles(symbol: string, timeframe: Timeframe) {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [live, setLive] = useState<Candle | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lastRef = useRef<Candle | null>(null);

  useEffect(() => {
    const { api, ms } = INTERVALS[timeframe];
    let cancelled = false;
    let loaded = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    lastRef.current = null;
    setCandles([]);
    setLive(null);
    setError(null);

    const to = Date.now();

    getCandles(symbol, api, to - HISTORY * ms, to, HISTORY)
      .then((history) => {
        if (cancelled) return;

        lastRef.current = history[history.length - 1] ?? null;
        loaded = true;
        setCandles(history);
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

  return { candles, live, error };
}
