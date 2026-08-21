import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BalanceRow from '@/components/balanceRow';

import {
  ACCOUNT_BALANCE,
  MOCK_BALANCES,
  MOCK_PROFILE,
  MOCK_STATS,
  MOCK_TRANSFERS,
  MockTransfer,
  balanceValue,
  shortAddress,
} from '@/data/mockAccount';
import { MOCK_POSITIONS, positionPnl } from '@/data/mockPositions';
import { Colors } from '@/theme/theme';
// import { useAuth } from '@/contexts/auth';

function usd(value: number, digits = 2) {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function compactUsd(value: number) {
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (Math.abs(value) >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return usd(value);
}

function shortDate(timestamp: string) {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function Card({
  title,
  action,
  children,
}: {
  title?: string;
  action?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{title}</Text>
          {action ? <Text style={styles.cardAction}>{action}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'negative';
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          tone === 'positive' && styles.positive,
          tone === 'negative' && styles.negative,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

function TransferRow({ transfer }: { transfer: MockTransfer }) {
  const incoming = transfer.type === 'deposit';

  return (
    <View style={styles.transfer}>
      <View style={styles.transferIcon}>
        <MaterialIcons
          name={incoming ? 'south-west' : 'north-east'}
          size={16}
          color={incoming ? Colors.positive : Colors.textSecondary}
        />
      </View>

      <View style={styles.transferBody}>
        <Text style={styles.transferTitle}>
          {incoming ? 'Deposit' : 'Withdraw'} · {transfer.asset}
        </Text>
        <Text style={styles.transferMeta}>
          {shortDate(transfer.timestamp)} ·{' '}
          {transfer.status === 'pending' ? 'Pending' : 'Completed'}
        </Text>
      </View>

      <Text
        style={[
          styles.transferAmount,
          incoming ? styles.positive : styles.negative,
        ]}
      >
        {incoming ? '+' : '-'}
        {transfer.amount.toLocaleString('en-US', { maximumFractionDigits: 4 })}
      </Text>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  hint,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
  hint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.setting, pressed && styles.pressed]}
    >
      <MaterialIcons name={icon} size={18} color={Colors.textSecondary} />
      <Text style={styles.settingLabel}>{label}</Text>
      {hint ? <Text style={styles.settingHint}>{hint}</Text> : null}
      <MaterialIcons
        name="chevron-right"
        size={20}
        color={Colors.textTertiary}
      />
    </Pressable>
  );
}

export default function AccountScreen() {
  // const { session, signOut } = useAuth();

  const { unrealised, marginUsed } = useMemo(
    () =>
      MOCK_POSITIONS.reduce(
        (totals, position) => ({
          unrealised: totals.unrealised + positionPnl(position),
          marginUsed: totals.marginUsed + position.margin,
        }),
        { unrealised: 0, marginUsed: 0 }
      ),
    []
  );

  const holdings = useMemo(
    () => MOCK_BALANCES.reduce((sum, balance) => sum + balanceValue(balance), 0),
    []
  );

  const equity = holdings + unrealised;
  const freeMargin = ACCOUNT_BALANCE + unrealised - marginUsed;
  const marginRatio = Math.min(marginUsed / (ACCOUNT_BALANCE + unrealised), 1);
  const inProfit = unrealised >= 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {MOCK_PROFILE.username.slice(0, 2).toUpperCase()}
            </Text>
          </View>

          <View style={styles.headerBody}>
            <Text style={styles.username}>{MOCK_PROFILE.username}</Text>
            <Text style={styles.address}>
              {shortAddress(MOCK_PROFILE.address)}
            </Text>
          </View>

          <View style={styles.tier}>
            <Text style={styles.tierText}>{MOCK_PROFILE.tier}</Text>
          </View>
        </View>

        {/* Equity + funding actions */}
        <View style={styles.equityCard}>
          <Text style={styles.equityLabel}>Total Account Value</Text>
          <Text style={styles.equityValue}>{usd(equity)}</Text>

          <Text
            style={[
              styles.equityPnl,
              inProfit ? styles.positive : styles.negative,
            ]}
          >
            {inProfit ? '+' : '-'}
            {usd(Math.abs(unrealised))} unrealised
          </Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.action,
                styles.actionPrimary,
                pressed && styles.pressed,
              ]}
            >
              <MaterialIcons
                name="add"
                size={16}
                color={Colors.textPrimary}
              />
              <Text style={styles.actionText}>Deposit</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <MaterialIcons
                name="arrow-outward"
                size={16}
                color={Colors.textPrimary}
              />
              <Text style={styles.actionText}>Withdraw</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <MaterialIcons
                name="swap-vert"
                size={16}
                color={Colors.textPrimary}
              />
              <Text style={styles.actionText}>Transfer</Text>
            </Pressable>
          </View>
        </View>

        {/* Margin health */}
        <Card title="Margin">
          <View style={styles.meterTrack}>
            <View
              style={[
                styles.meterFill,
                { width: `${Math.round(marginRatio * 100)}%` },
                marginRatio > 0.8 && styles.meterFillDanger,
              ]}
            />
          </View>

          <Text style={styles.meterCaption}>
            {(marginRatio * 100).toFixed(1)}% of collateral in use
          </Text>

          <View style={styles.statRow}>
            <Stat label="Margin Used" value={usd(marginUsed, 0)} />
            <Stat label="Free Margin" value={usd(freeMargin, 0)} />
            <Stat
              label="Open Positions"
              value={String(MOCK_POSITIONS.length)}
            />
          </View>
        </Card>

        {/* Balances */}
        <Card title="Balances" action={usd(holdings)}>
          {MOCK_BALANCES.map((balance, index) => (
            <View
              key={balance.asset}
              style={index > 0 ? styles.divider : undefined}
            >
              <BalanceRow balance={balance} />
            </View>
          ))}
        </Card>

        {/* Trading stats */}
        <Card title="Last 30 Days">
          <View style={styles.statRow}>
            <Stat label="Volume" value={compactUsd(MOCK_STATS.volume30d)} />
            <Stat label="Fees Paid" value={usd(MOCK_STATS.fees30d)} />
            <Stat label="Trades" value={String(MOCK_STATS.trades30d)} />
          </View>

          <View style={[styles.statRow, styles.statRowSpaced]}>
            <Stat
              label="Realised PnL"
              value={usd(MOCK_STATS.realisedPnl)}
              tone={MOCK_STATS.realisedPnl >= 0 ? 'positive' : 'negative'}
            />
            <Stat
              label="Funding"
              value={usd(MOCK_STATS.fundingAllTime)}
              tone={MOCK_STATS.fundingAllTime >= 0 ? 'positive' : 'negative'}
            />
            <Stat
              label="Fees"
              value={`${(MOCK_PROFILE.makerFee * 100).toFixed(3)}% / ${(
                MOCK_PROFILE.takerFee * 100
              ).toFixed(3)}%`}
            />
          </View>
        </Card>

        {/* Transfers */}
        <Card title="Recent Transfers" action="View all">
          {MOCK_TRANSFERS.map((transfer, index) => (
            <View
              key={transfer.id}
              style={index > 0 ? styles.divider : undefined}
            >
              <TransferRow transfer={transfer} />
            </View>
          ))}
        </Card>

        {/* Settings */}
        <Card title="Settings">
          <SettingRow
            icon="tune"
            label="Trading Preferences"
            hint="Cross · 10x"
          />
          <SettingRow icon="notifications-none" label="Notifications" />
          <SettingRow icon="lock-outline" label="Security" hint="2FA on" />
          <SettingRow icon="vpn-key" label="API Keys" />
          <SettingRow icon="help-outline" label="Support" />
        </Card>

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
          // onPress={signOut}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>

        <Text style={styles.footer}>
          {MOCK_PROFILE.email} · member since {shortDate(MOCK_PROFILE.joinedAt)}
        </Text>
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

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
  },

  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  headerBody: {
    flex: 1,
    marginLeft: 12,
  },

  username: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  address: {
    marginTop: 2,
    fontSize: 12,
    color: Colors.textSecondary,
  },

  tier: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: Colors.surfaceElevated,
  },

  tierText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
  },

  equityCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  equityLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
  },

  equityValue: {
    marginTop: 6,
    fontSize: 32,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },

  equityPnl: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },

  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
  },

  actionPrimary: {
    backgroundColor: Colors.accent,
  },

  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  card: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  cardAction: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },

  meterTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceElevated,
  },

  meterFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },

  meterFillDanger: {
    backgroundColor: Colors.negative,
  },

  meterCaption: {
    marginTop: 8,
    fontSize: 11,
    color: Colors.textTertiary,
  },

  statRow: {
    flexDirection: 'row',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  statRowSpaced: {
    marginTop: 12,
  },

  stat: {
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

  positive: {
    color: Colors.positive,
  },

  negative: {
    color: Colors.negative,
  },

  divider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  transfer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },

  transferIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
  },

  transferBody: {
    flex: 1,
    marginLeft: 12,
  },

  transferTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  transferMeta: {
    marginTop: 2,
    fontSize: 11,
    color: Colors.textTertiary,
  },

  transferAmount: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },

  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },

  settingLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  settingHint: {
    fontSize: 11,
    color: Colors.textTertiary,
  },

  pressed: {
    opacity: 0.6,
  },

  signOut: {
    marginTop: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  signOutText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.negative,
  },

  footer: {
    marginTop: 16,
    fontSize: 11,
    textAlign: 'center',
    color: Colors.textTertiary,
  },
});
