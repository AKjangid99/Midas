import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FillRow from '@/components/fillRow';
import OpenOrders, { OrderRow } from '@/components/openOrders';
import EquityHero from '@/components/portfolio/equityHero';
import PositionCard from '@/components/positionCard';
import SignInPrompt from '@/components/signInPrompt';
import EmptyState from '@/components/ui/emptyState';
import UnderlineTabs from '@/components/ui/underlineTabs';

import { useAuth } from '@/contexts/auth';
import { usePortfolio, usePortfolioPolling } from '@/contexts/portfolio';
import { useToast } from '@/contexts/toast';
import { errorMessage } from '@/lib/errors';
import { perpLabel } from '@/lib/format';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { Fill, Order, Position } from '@/lib/types';
import { Colors, Space, Type } from '@/theme/theme';

type Tab = 'positions' | 'orders' | 'history' | 'fills';

const TAB_LABELS: Record<Tab, string> = {
  positions: 'Positions',
  orders: 'Orders',
  history: 'History',
  fills: 'Fills',
};

export default function PositionsScreen() {
  usePortfolioPolling();

  const { summary, positions, orders, orderHistory, fills, loading, refresh, cancelOrder } =
    usePortfolio();
  const { refreshControl, refreshing } = usePullToRefresh(refresh);
  const { session } = useAuth();
  const [tab, setTab] = useState<Tab>('positions');

  const toast = useToast();

  const handleCancel = async (order: Order) => {
    try {
      await cancelOrder(order);
      toast.show({ variant: 'success', title: 'Order cancelled', detail: perpLabel(order.symbol) });
    } catch (e) {
      toast.show({ variant: 'error', title: 'Could not cancel order', detail: errorMessage(e) });
    }
  };

  const counts: Record<Tab, number> = {
    positions: positions.length,
    orders: orders.length,
    history: orderHistory.length,
    fills: fills.length,
  };

  // Until the first fetch lands, a spinner reads better than a false "nothing here".
  const firstLoad =
    loading &&
    positions.length === 0 &&
    orders.length === 0 &&
    orderHistory.length === 0 &&
    fills.length === 0;

  const tabs = (Object.keys(TAB_LABELS) as Tab[]).map((key) => ({
    key,
    label: `${TAB_LABELS[key]} ${counts[key]}`,
  }));

  if (!session) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.content]} edges={['top']}>
        <Text style={styles.title}>Portfolio</Text>
        <SignInPrompt message="Your positions, orders and fills appear here once you sign in." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
      >
        {refreshing && Platform.OS === 'ios' && (
          <ActivityIndicator color={Colors.accent} style={styles.pullLoader} />
        )}

        <Text style={styles.title}>Portfolio</Text>

        <EquityHero summary={summary} />

        <UnderlineTabs tabs={tabs} value={tab} onChange={setTab} style={styles.tabs} />

        {firstLoad ? (
          <ActivityIndicator color={Colors.textSecondary} style={styles.loader} />
        ) : (
          <TabContent
            tab={tab}
            positions={positions}
            orders={orders}
            orderHistory={orderHistory}
            fills={fills}
            onCancelOrder={handleCancel}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type TabContentProps = {
  tab: Tab;
  positions: Position[];
  orders: Order[];
  orderHistory: Order[];
  fills: Fill[];
  onCancelOrder: (order: Order) => void;
};

function TabContent({
  tab,
  positions,
  orders,
  orderHistory,
  fills,
  onCancelOrder,
}: TabContentProps) {
  switch (tab) {
    case 'positions':
      return <PositionList positions={positions} />;

    case 'orders':
      return <OpenOrders orders={orders} onCancel={onCancelOrder} />;

    case 'history':
      if (orderHistory.length === 0) {
        return <EmptyState title="No order history" hint="Filled and cancelled orders will be listed here." />;
      }
      return orderHistory.map((order) => <OrderRow key={order.id} order={order} />);

    case 'fills':
      if (fills.length === 0) {
        return (
          <EmptyState title="No fills yet" hint="Trades you execute will be listed here." />
        );
      }
      return fills.map((fill) => <FillRow key={fill.id} fill={fill} />);
  }
}

function PositionList({ positions }: { positions: Position[] }) {
  if (positions.length === 0) {
    return <EmptyState title="No open positions" hint="Positions you open will show up here." />;
  }

  return (
    <View style={styles.positionList}>
      {positions.map((position) => (
        <PositionCard key={position.id} position={position} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingHorizontal: Space.xl,
    paddingTop: Space.sm,
    paddingBottom: Space.xxxl,
  },

  title: {
    ...Type.h1,
    color: Colors.textPrimary,
    marginBottom: Space.xl,
  },

  tabs: {
    marginTop: Space.xxl,
    marginBottom: Space.md,
  },

  positionList: {
    gap: Space.sm + 2,
  },

  pullLoader: {
    marginBottom: Space.md,
  },

  loader: {
    marginTop: Space.xxxl,
  },
});
