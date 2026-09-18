import { useFocusEffect } from 'expo-router';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { useAuth } from '@/contexts/auth';
import { useMarkets } from '@/contexts/markets';
import { useToast } from '@/contexts/toast';
import type { NewOrder } from '@/lib/api';
import * as api from '@/lib/api';
import { baseAsset, formatPrice } from '@/lib/format';
import {
  accountSummary,
  findNewlyFilled,
  markToMarket,
  summarizeFills,
  type OrderOutcome,
} from '@/lib/portfolio';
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
  placeOrder: (order: NewOrder) => Promise<OrderOutcome>;
  cancelOrder: (order: Order) => Promise<void>;
  closePosition: (position: Position) => Promise<OrderOutcome>;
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
  const { session } = useAuth();

  useFocusEffect(
    useCallback(() => {

      if (!session) return;

      refresh();
      const id = setInterval(refresh, POLL_MS);
      return () => clearInterval(id);
    }, [refresh, session])
  );
}

export function PortfolioProvider({ children }: PropsWithChildren) {
  const [balance, setBalance] = useState<Balance>({ available: 0, locked: 0 });
  const [backendPositions, setPositions] = useState<Position[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);
  const [loading, setLoading] = useState(true);

  const { session } = useAuth();
  const signedIn = session !== null;
  const toast = useToast();

  const lastOrderStatus = useRef<Map<string, Order['status']> | null>(null);


  useEffect(() => {
    if (signedIn) return;

    setBalance({ available: 0, locked: 0 });
    setPositions([]);
    setAllOrders([]);
    setFills([]);
    setLoading(false);
    lastOrderStatus.current = null;
  }, [signedIn]);

  const { markets } = useMarkets();
  const positions = useMemo(
    () =>
      backendPositions.map((position) =>
        markToMarket(position, markets.find((m) => m.symbol === position.symbol)?.price)
      ),
    [backendPositions, markets]
  );


  const announceFills = useCallback(
    (orders: Order[]) => {
      const previous = lastOrderStatus.current;
      lastOrderStatus.current = new Map(orders.map((order) => [order.id, order.status]));
      if (!previous) return;

      for (const order of findNewlyFilled(previous, orders)) {
        const side = order.side === 'buy' ? 'Long' : 'Short';
        const price = order.price !== undefined ? ` @ ${formatPrice(order.price)}` : '';

        toast.show({
          variant: 'success',
          title: order.status === 'filled' ? 'Order filled' : 'Order partially filled',
          detail: `${side} ${order.quantity} ${baseAsset(order.symbol)}${price}`,
        });
      }
    },
    [toast]
  );

  const refresh = useCallback(async () => {
    if (!signedIn) return;

    try {
      const [nextBalance, nextPositions, nextOrders] = await Promise.all([
        api.getBalance(),
        api.getPositions(),
        api.getOrders(),
      ]);

      setBalance(nextBalance);
      setPositions(nextPositions);
      setAllOrders(nextOrders);
      announceFills(nextOrders);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [signedIn, announceFills]);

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
      return summarizeFills(result.fills);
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
      return placeOrder({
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
