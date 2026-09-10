import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FillRow from '@/components/fillRow';
import OpenOrders from '@/components/openOrders';
import PositionCard from '@/components/positionCard';

import { usePortfolio, usePortfolioPolling } from '@/contexts/portfolio';
import { usd } from '@/lib/format';
import { Order, Position } from '@/lib/types';
import { Colors, FontFamily } from '@/theme/theme';

type Tab = 'positions' | 'orders' | 'fills';

const TABS: { key: Tab; label: string }[] = [
  { key: 'positions', label: 'Positions' },
  { key: 'orders', label: 'Orders' },
  { key: 'fills', label: 'Fills' },
];

function Summary() {
  const { summary } = usePortfolio();
  const { equity, unrealised, marginUsed, notional, freeMargin } = summary;
  const inProfit = unrealised >= 0;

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
        {usd(Math.abs(unrealised))} unrealised
      </Text>

      <View style={styles.summaryRow}>
        <View style={styles.summaryStat}>
          <Text style={styles.statLabel}>Margin Used</Text>
          <Text style={styles.statValue}>{usd(marginUsed, 0)}</Text>
        </View>

        <View style={styles.summaryStat}>
          <Text style={styles.statLabel}>Notional</Text>
          <Text style={styles.statValue}>{usd(notional, 0)}</Text>
        </View>

        <View style={styles.summaryStat}>
          <Text style={styles.statLabel}>Free Margin</Text>
          <Text style={styles.statValue}>{usd(freeMargin, 0)}</Text>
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

function showError(title: string, error: unknown) {
  Alert.alert(title, error instanceof Error ? error.message : 'Something went wrong.');
}

export default function PositionsScreen() {
  usePortfolioPolling();

  const { positions, orders, fills, closePosition, cancelOrder } = usePortfolio();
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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Portfolio</Text>

        <Summary />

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
                onClose={handleClose}
              />
            ))
          ))}

        {tab === 'orders' && (
          <OpenOrders orders={orders} onCancel={handleCancel} />
        )}

        {tab === 'fills' &&
          (fills.length === 0 ? (
            <Empty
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
    fontFamily: FontFamily.semibold,
    fontSize: 28,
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
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textTertiary,
  },

  summaryValue: {
    marginTop: 6,
    fontFamily: FontFamily.semibold,
    fontSize: 30,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },

  summaryPnl: {
    marginTop: 4,
    fontFamily: FontFamily.semibold,
    fontSize: 13,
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
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.textTertiary,
  },

  statValue: {
    marginTop: 4,
    fontFamily: FontFamily.semibold,
    fontSize: 13,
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
    fontFamily: FontFamily.semibold,
    fontSize: 13,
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
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: Colors.textSecondary,
  },

  emptyHint: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textTertiary,
  },
});
