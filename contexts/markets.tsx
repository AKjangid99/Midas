import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { useStorageState } from '@/hooks/use-storage-state';
import { getCandles, getMarkets } from '@/lib/api';
import { Market } from '@/lib/types';
import { subscribeTrades } from '@/lib/ws';

const FAVORITES_KEY = 'perps.favorites';
const HOUR_MS = 60 * 60 * 1000;

type MarketsContextValue = {
  markets: Market[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  toggleFavorite: (symbol: string) => void;
  /** The market for `symbol`, or the first one when it is missing/unknown. */
  find: (symbol?: string) => Market | undefined;
};

const MarketsContext = createContext<MarketsContextValue | null>(null);

export function useMarkets() {
  const value = use(MarketsContext);
  if (!value) throw new Error('useMarkets must be used within a <MarketsProvider />');
  return value;
}

// There is no ticker endpoint, so price, 24h change, volume and the sparkline
// are all derived from the last 24 hourly candles.
// TODO: name, funding, high/low and max leverage have no source; ask for a
// ticker endpoint if they are needed.
async function loadMarket(symbol: string): Promise<Omit<Market, 'favorite'>> {
  const [base = symbol, quote = ''] = symbol.split('_');
  const now = Date.now();

  const candles = await getCandles(symbol, '1h', now - 24 * HOUR_MS, now, 24).catch(() => []);
  const first = candles[0];
  const last = candles[candles.length - 1];

  return {
    symbol,
    base,
    quote,
    price: last?.close ?? 0,
    open: first?.open ?? 0,
    high: candles.length ? Math.max(...candles.map((c) => c.high)) : 0,
    low: candles.length ? Math.min(...candles.map((c) => c.low)) : 0,
    volume: candles.reduce((sum, c) => sum + c.volume * c.close, 0),
    sparkline: candles.map((c) => c.close),
  };
}

export function MarketsProvider({ children }: PropsWithChildren) {
  const [base, setBase] = useState<Omit<Market, 'favorite'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [[, rawFavorites], setRawFavorites] = useStorageState(FAVORITES_KEY);

  const favorites = useMemo<string[]>(() => {
    try {
      return rawFavorites ? JSON.parse(rawFavorites) : [];
    } catch {
      return [];
    }
  }, [rawFavorites]);

  const refresh = useCallback(async () => {
    try {
      const symbols = await getMarkets();
      setBase(await Promise.all(symbols.map(loadMarket)));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load markets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Live price: every trade moves the market's price and 24h range.
  const symbolKey = base.map((market) => market.symbol).join(',');

  useEffect(() => {
    if (!symbolKey) return;

    return subscribeTrades(symbolKey.split(','), (trade) => {
      setBase((current) =>
        current.map((market) =>
          market.symbol === trade.symbol
            ? {
                ...market,
                price: trade.price,
                open: market.open || trade.price,
                high: Math.max(market.high, trade.price),
                low: market.low > 0 ? Math.min(market.low, trade.price) : trade.price,
              }
            : market
        )
      );
    });
  }, [symbolKey]);

  const markets = useMemo(
    () => base.map((market) => ({ ...market, favorite: favorites.includes(market.symbol) })),
    [base, favorites]
  );

  const toggleFavorite = useCallback(
    (symbol: string) => {
      const next = favorites.includes(symbol)
        ? favorites.filter((s) => s !== symbol)
        : [...favorites, symbol];

      setRawFavorites(JSON.stringify(next));
    },
    [favorites, setRawFavorites]
  );

  const find = useCallback(
    (symbol?: string) => markets.find((market) => market.symbol === symbol) ?? markets[0],
    [markets]
  );

  const value = useMemo(
    () => ({ markets, loading, error, refresh, toggleFavorite, find }),
    [markets, loading, error, refresh, toggleFavorite, find]
  );

  return <MarketsContext value={value}>{children}</MarketsContext>;
}
