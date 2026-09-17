import { useFocusEffect } from 'expo-router';
import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { useMarkets } from '@/contexts/markets';
import type { NewOrder } from '@/lib/api';
import * as api from '@/lib/api';
import { accountSummary, markToMarket } from '@/lib/portfolio';
import { Balance, Fill, Order, Position } from '@/lib/types';

const POLL_MS = 10000;
const ORDER_LAG_MS = 1200;

type PortfolioContextValue = {
  balance: Balance;
  positions: Position[];
  orders: Order[];
  fills: Fill[];
  summary: ReturnType<typeof accountSummary>;
  loading: boolean;
  refresh: () => Promise<void>;
  placeOrder: (order: NewOrder) => Promise<void>;
  cancelOrder: (order: Order) => Promise<void>;
  closePosition: (position: Position) => Promise<void>;
  deposit: (amount: number) => Promise<void>;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function usePortfolio() {
  const value = use(PortfolioContext);
  if (!value) throw new Error('usePortfolio must be used within a <PortfolioProvider />');
  return value;
}

export function usePortfolioPolling() {
  const { refresh } = usePortfolio();

  useFocusEffect(
    useCallback(() => {
      refresh();
      const id = setInterval(refresh, POLL_MS);
      return () => clearInterval(id);
    }, [refresh])
  );
}

export function PortfolioProvider({ children }: PropsWithChildren) {
  const [balance, setBalance] = useState<Balance>({ available: 0, locked: 0 });
  const [backendPositions, setPositions] = useState<Position[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);
  const [loading, setLoading] = useState(true);

  const { markets } = useMarkets();
  const positions = useMemo(
    () =>
      backendPositions.map((position) =>
        markToMarket(position, markets.find((m) => m.symbol === position.symbol)?.price)
      ),
    [backendPositions, markets]
  );

  const refresh = useCallback(async () => {
    try {
      const [nextBalance, nextPositions, nextOrders] = await Promise.all([
        api.getBalance(),
        api.getPositions(),
        api.getOrders(),
      ]);

      setBalance(nextBalance);
      setPositions(nextPositions);
      setAllOrders(nextOrders);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSoon = useCallback(() => {
    refresh();
    setTimeout(refresh, ORDER_LAG_MS);
  }, [refresh]);

  const placeOrder = useCallback(
    async (order: NewOrder) => {
      const result = await api.createOrder(order);

      // TODO: there is no fills endpoint. These are the fills returned by our
      // own orders (always as taker), so they are lost on restart and never
      // include a resting order that fills later. Swap for GET /fills if the
      // backend adds one.
      if (result.fills.length > 0) {
        setFills((current) => [
          ...result.fills.map((fill) => ({
            id: `${fill.orderId}:${fill.createdAt}:${fill.price}`,
            symbol: fill.symbol,
            side: order.side,
            price: fill.price,
            quantity: fill.quantity,
            role: 'taker' as const,
            timestamp: fill.createdAt,
          })),
          ...current,
        ]);
      }

      refreshSoon();
    },
    [refreshSoon]
  );

  const cancelOrder = useCallback(
    async (order: Order) => {
      // Optimistic, then reconcile with the server either way.
      setAllOrders((current) => current.filter((o) => o.id !== order.id));

      try {
        await api.cancelOrder(order);
      } finally {
        refresh();
      }
    },
    [refresh]
  );

  // There is no close endpoint: close by sending the opposite market order.
  // TODO: leverage isn't known for a position, so this goes out at 1x.
  const closePosition = useCallback(
    async (position: Position) => {
      await placeOrder({
        symbol: position.symbol,
        side: position.side === 'long' ? 'sell' : 'buy',
        orderType: 'market',
        quantity: position.size,
        price: position.markPrice,
      });
    },
    [placeOrder]
  );

  const deposit = useCallback(
    async (amount: number) => {
      await api.addBalance(amount);
      await refresh();
    },
    [refresh]
  );

  const orders = useMemo(
    () => allOrders.filter((o) => o.status === 'open' || o.status === 'partiallyFilled'),
    [allOrders]
  );

  const summary = useMemo(() => accountSummary(balance, positions), [balance, positions]);

  const value = useMemo(
    () => ({
      balance,
      positions,
      orders,
      fills,
      summary,
      loading,
      refresh,
      placeOrder,
      cancelOrder,
      closePosition,
      deposit,
    }),
    [balance, positions, orders, fills, summary, loading, refresh, placeOrder, cancelOrder, closePosition, deposit]
  );

  return <PortfolioContext value={value}>{children}</PortfolioContext>;
}
