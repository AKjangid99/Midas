import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BalanceRow from '@/components/balanceRow';
import DepositModal from '@/components/depositModal';

import { useAuth } from '@/contexts/auth';
import { usePortfolio, usePortfolioPolling } from '@/contexts/portfolio';
import { usd } from '@/lib/format';
import { Colors, FontFamily } from '@/theme/theme';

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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function SettingRow({
  icon,
  label,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.setting, pressed && styles.pressed]}
    >
      <MaterialIcons name={icon} size={18} color={Colors.textSecondary} />
      <Text style={styles.settingLabel}>{label}</Text>
      <MaterialIcons
        name="chevron-right"
        size={20}
        color={Colors.textTertiary}
      />
    </Pressable>
  );
}

export default function AccountScreen() {
  usePortfolioPolling();

  const { session, signOut } = useAuth();
  const { balance, positions, summary, deposit } = usePortfolio();
  const [depositVisible, setDepositVisible] = useState(false);

  const username = session?.user.username ?? '';
  const { equity, unrealised, marginUsed, freeMargin } = summary;

  const marginRatio = equity > 0 ? Math.min(marginUsed / equity, 1) : 0;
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
              {username.slice(0, 2).toUpperCase()}
            </Text>
          </View>

          <View style={styles.headerBody}>
            <Text style={styles.username}>{username}</Text>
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
              onPress={() => setDepositVisible(true)}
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
            <Stat label="Open Positions" value={String(positions.length)} />
          </View>
        </Card>

        {/* Balances */}
        <Card title="Balances" action={usd(balance.available + balance.locked)}>
          <BalanceRow
            balance={{
              asset: 'USDC',
              name: 'USD Coin',
              amount: balance.available + balance.locked,
              price: 1,
              collateral: true,
            }}
          />
        </Card>

        {/* Settings */}
        <Card title="Settings">
          <SettingRow icon="tune" label="Trading Preferences" />
          <SettingRow icon="notifications-none" label="Notifications" />
          <SettingRow icon="lock-outline" label="Security" />
          <SettingRow icon="vpn-key" label="API Keys" />
          <SettingRow icon="help-outline" label="Support" />
        </Card>

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
          onPress={signOut}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>

      <DepositModal
        visible={depositVisible}
        onClose={() => setDepositVisible(false)}
        onDeposit={deposit}
      />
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
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    color: Colors.textPrimary,
  },

  headerBody: {
    flex: 1,
    marginLeft: 12,
  },

  username: {
    fontFamily: FontFamily.semibold,
    fontSize: 20,
    color: Colors.textPrimary,
  },

  address: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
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
    fontFamily: FontFamily.semibold,
    fontSize: 11,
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
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textTertiary,
  },

  equityValue: {
    marginTop: 6,
    fontFamily: FontFamily.semibold,
    fontSize: 32,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },

  equityPnl: {
    marginTop: 4,
    fontFamily: FontFamily.semibold,
    fontSize: 13,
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
    fontFamily: FontFamily.semibold,
    fontSize: 13,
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
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.textPrimary,
  },

  cardAction: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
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
    fontFamily: FontFamily.regular,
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
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.textPrimary,
  },

  transferMeta: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.textTertiary,
  },

  transferAmount: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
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
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.textPrimary,
  },

  settingHint: {
    fontFamily: FontFamily.regular,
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
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: Colors.negative,
  },

  footer: {
    marginTop: 16,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    textAlign: 'center',
    color: Colors.textTertiary,
  },
});
