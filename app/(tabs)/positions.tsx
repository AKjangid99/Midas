import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FillRow from '@/components/fillRow';
import OpenOrders from '@/components/openOrders';
import EquityHero from '@/components/portfolio/equityHero';
import PositionCard from '@/components/positionCard';
import EmptyState from '@/components/ui/emptyState';
import UnderlineTabs from '@/components/ui/underlineTabs';

import { usePortfolio, usePortfolioPolling } from '@/contexts/portfolio';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { Fill, Order, Position } from '@/lib/types';
import { Colors, Space, Type } from '@/theme/theme';

type Tab = 'positions' | 'orders' | 'fills';

const TAB_LABELS: Record<Tab, string> = {
  positions: 'Positions',
  orders: 'Orders',
  fills: 'Fills',
};

function showError(title: string, error: unknown) {
  Alert.alert(title, error instanceof Error ? error.message : 'Something went wrong.');
}

export default function PositionsScreen() {
  usePortfolioPolling();

  const { summary, positions, orders, fills, loading, refresh, closePosition, cancelOrder } =
    usePortfolio();
  const { refreshControl, refreshing } = usePullToRefresh(refresh);
  const [tab, setTab] = useState<Tab>('positions');

  const handleClose = (position: Position) =>
    closePosition(position).catch((e) => showError('Could not close position', e));

  const handleCancel = (order: Order) =>
    cancelOrder(order).catch((e) => showError('Could not cancel order', e));

  const counts: Record<Tab, number> = {
    positions: positions.length,
    orders: orders.length,
    fills: fills.length,
  };

  // Until the first fetch lands, a spinner reads better than a false "nothing here".
  const firstLoad = loading && positions.length === 0 && orders.length === 0 && fills.length === 0;

  const tabs = (Object.keys(TAB_LABELS) as Tab[]).map((key) => ({
    key,
    label: `${TAB_LABELS[key]} ${counts[key]}`,
  }));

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
            fills={fills}
            onClosePosition={handleClose}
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
  fills: Fill[];
  onClosePosition: (position: Position) => void;
  onCancelOrder: (order: Order) => void;
};

function TabContent({ tab, positions, orders, fills, onClosePosition, onCancelOrder }: TabContentProps) {
  switch (tab) {
    case 'positions':
      return <PositionList positions={positions} onClose={onClosePosition} />;

    case 'orders':
      return <OpenOrders orders={orders} onCancel={onCancelOrder} />;

    case 'fills':
      if (fills.length === 0) {
        return (
          <EmptyState title="No fills yet" hint="Trades you execute this session will be listed here." />
        );
      }
      return fills.map((fill) => <FillRow key={fill.id} fill={fill} />);
  }
}

type PositionListProps = {
  positions: Position[];
  onClose: (position: Position) => void;
};

function PositionList({ positions, onClose }: PositionListProps) {
  if (positions.length === 0) {
    return <EmptyState title="No open positions" hint="Positions you open will show up here." />;
  }

  return (
    <View style={styles.positionList}>
      {positions.map((position) => (
        <PositionCard key={position.id} position={position} onClose={onClose} />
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
