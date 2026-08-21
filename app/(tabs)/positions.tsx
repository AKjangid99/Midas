import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FillRow from '@/components/fillRow';
import OpenOrders from '@/components/openOrders';
import PositionCard from '@/components/positionCard';

import { ACCOUNT_BALANCE } from '@/data/mockAccount';
import { MOCK_ORDERS, MockOrder } from '@/data/mockOrders';
import {
  MOCK_FILLS,
  MOCK_POSITIONS,
  MockPosition,
  positionNotional,
  positionPnl,
} from '@/data/mockPositions';
import { Colors } from '@/theme/theme';

type Tab = 'positions' | 'orders' | 'fills';

const TABS: { key: Tab; label: string }[] = [
  { key: 'positions', label: 'Positions' },
  { key: 'orders', label: 'Orders' },
  { key: 'fills', label: 'Fills' },
];

function usd(value: number, digits = 2) {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function Summary({ positions }: { positions: MockPosition[] }) {
  const { pnl, margin, notional } = useMemo(() => {
    return positions.reduce(
      (totals, position) => ({
        pnl: totals.pnl + positionPnl(position),
        margin: totals.margin + position.margin,
        notional: totals.notional + positionNotional(position),
      }),
      { pnl: 0, margin: 0, notional: 0 }
    );
  }, [positions]);

  const equity = ACCOUNT_BALANCE + pnl;
  const inProfit = pnl >= 0;

  return (
    <View style={styles.summary}>
      <Text style={styles.summaryLabel}>Account Equity</Text>
      <Text style={styles.summaryValue}>{usd(equity)}</Text>

      <Text
        style={[
          styles.summaryPnl,
          inProfit ? styles.positive : styles.negative,
        ]}
      >
        {inProfit ? '+' : '-'}
        {usd(Math.abs(pnl))} unrealised
      </Text>

      <View style={styles.summaryRow}>
        <View style={styles.summaryStat}>
          <Text style={styles.statLabel}>Margin Used</Text>
          <Text style={styles.statValue}>{usd(margin, 0)}</Text>
        </View>

        <View style={styles.summaryStat}>
          <Text style={styles.statLabel}>Notional</Text>
          <Text style={styles.statValue}>{usd(notional, 0)}</Text>
        </View>

        <View style={styles.summaryStat}>
          <Text style={styles.statLabel}>Free Margin</Text>
          <Text style={styles.statValue}>{usd(equity - margin, 0)}</Text>
        </View>
      </View>
    </View>
  );
}

function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.empty}>{title}</Text>
      <Text style={styles.emptyHint}>{hint}</Text>
    </View>
  );
}

export default function PositionsScreen() {
  const [tab, setTab] = useState<Tab>('positions');
  const [positions, setPositions] = useState<MockPosition[]>(MOCK_POSITIONS);
  const [orders, setOrders] = useState<MockOrder[]>(MOCK_ORDERS);

  const closePosition = (id: string) => {
    setPositions((current) => current.filter((position) => position.id !== id));
  };

  const cancelOrder = (id: string) => {
    setOrders((current) => current.filter((order) => order.id !== id));
  };

  const counts: Record<Tab, number> = {
    positions: positions.length,
    orders: orders.length,
    fills: MOCK_FILLS.length,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Portfolio</Text>

        <Summary positions={positions} />

        {/* Tabs */}
        <View style={styles.tabBar}>
          {TABS.map((item) => {
            const active = item.key === tab;

            return (
              <Pressable
                key={item.key}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setTab(item.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[styles.tabText, active && styles.tabTextActive]}
                >
                  {item.label} ({counts[item.key]})
                </Text>
              </Pressable>
            );
          })}
        </View>

        {tab === 'positions' &&
          (positions.length === 0 ? (
            <Empty
              title="No open positions"
              hint="Positions you open will show up here."
            />
          ) : (
            positions.map((position) => (
              <PositionCard
                key={position.id}
                position={position}
                onClose={closePosition}
              />
            ))
          ))}

        {tab === 'orders' && (
          <OpenOrders orders={orders} onCancel={cancelOrder} />
        )}

        {tab === 'fills' &&
          (MOCK_FILLS.length === 0 ? (
            <Empty
              title="No fills yet"
              hint="Executed trades will be listed here."
            />
          ) : (
            MOCK_FILLS.map((fill) => <FillRow key={fill.id} fill={fill} />)
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  summary: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  summaryLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
  },

  summaryValue: {
    marginTop: 6,
    fontSize: 30,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },

  summaryPnl: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },

  positive: {
    color: Colors.positive,
  },

  negative: {
    color: Colors.negative,
  },

  summaryRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  summaryStat: {
    flex: 1,
  },

  statLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
  },

  statValue: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },

  tabBar: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    marginBottom: 16,
    padding: 4,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },

  tab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 9,
  },

  tabActive: {
    backgroundColor: Colors.surfaceElevated,
  },

  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  tabTextActive: {
    color: Colors.textPrimary,
  },

  emptyState: {
    padding: 24,
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  empty: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  emptyHint: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.textTertiary,
  },
});
