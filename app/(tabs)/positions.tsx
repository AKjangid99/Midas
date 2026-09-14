import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FillRow from '@/components/fillRow';
import OpenOrders from '@/components/openOrders';
import EquityHero from '@/components/portfolio/equityHero';
import PositionCard from '@/components/positionCard';
import EmptyState from '@/components/ui/emptyState';
import UnderlineTabs from '@/components/ui/underlineTabs';

import { usePortfolio, usePortfolioPolling } from '@/contexts/portfolio';
import { Order, Position } from '@/lib/types';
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

  const { summary, positions, orders, fills, closePosition, cancelOrder } = usePortfolio();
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

  const tabs = (Object.keys(TAB_LABELS) as Tab[]).map((key) => ({
    key,
    label: `${TAB_LABELS[key]} ${counts[key]}`,
  }));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Portfolio</Text>

        <EquityHero summary={summary} />

        <UnderlineTabs tabs={tabs} value={tab} onChange={setTab} style={styles.tabs} />

        {tab === 'positions' && (
          <PositionList positions={positions} onClose={handleClose} />
        )}

        {tab === 'orders' && <OpenOrders orders={orders} onCancel={handleCancel} />}

        {tab === 'fills' &&
          (fills.length === 0 ? (
            <EmptyState
              title="No fills yet"
              hint="Trades you execute this session will be listed here."
            />
          ) : (
            fills.map((fill) => <FillRow key={fill.id} fill={fill} />)
          ))}
      </ScrollView>
    </SafeAreaView>
  );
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
});
