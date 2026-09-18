import { Bell, CircleHelp, KeyRound, Lock, SlidersHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AccountValueCard from '@/components/account/accountValueCard';
import ProfileHeader from '@/components/account/profileHeader';
import SettingRow from '@/components/account/settingRow';
import BalanceRow from '@/components/balanceRow';
import DepositModal from '@/components/depositModal';
import SignInPrompt from '@/components/signInPrompt';

import { useAuth } from '@/contexts/auth';
import { usePortfolio, usePortfolioPolling } from '@/contexts/portfolio';
import { usd } from '@/lib/format';
import { Colors, Radius, Space, Type } from '@/theme/theme';

export default function AccountScreen() {
  usePortfolioPolling();

  const { session, signOut } = useAuth();
  const { balance, summary, deposit } = usePortfolio();
  const [depositVisible, setDepositVisible] = useState(false);

  const username = session?.user.username ?? '';
  const totalBalance = balance.available + balance.locked;

  if (!session) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          <Text style={styles.guestTitle}>Account</Text>
          <SignInPrompt message="Sign in to deposit, see your balance and start trading." />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
      >
        <ProfileHeader username={username} />

        <AccountValueCard
          equity={summary.equity}
          unrealised={summary.unrealised}
          onDeposit={() => setDepositVisible(true)}
        />

        {/* <MarginHealth
          marginUsed={summary.marginUsed}
          freeMargin={summary.freeMargin}
          equity={summary.equity}
        /> */}

        <Section title="Balances" trailing={usd(totalBalance)}>
          <BalanceRow
            balance={{
              asset: 'USDC',
              name: 'USD Coin',
              amount: totalBalance,
              price: 1,
              collateral: true,
            }}
          />
        </Section>

        <Section title="Settings">
          <SettingRow icon={SlidersHorizontal} label="Trading preferences" />
          <SettingRow icon={Bell} label="Notifications" />
          <SettingRow icon={Lock} label="Security" />
          <SettingRow icon={KeyRound} label="API keys" />
          <SettingRow icon={CircleHelp} label="Support" />
        </Section>

        <Pressable
          style={({ pressed }) => [styles.signOut, pressed && styles.signOutPressed]}
          onPress={signOut}
          accessibilityRole="button"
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

type SectionProps = {
  title: string;
  /** Right-aligned summary next to the title, e.g. a total. */
  trailing?: string;
  children: React.ReactNode;
};

function Section({ title, trailing, children }: SectionProps) {
  return (
    <View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {trailing && <Text style={styles.sectionTrailing}>{trailing}</Text>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    gap: Space.lg,
    paddingHorizontal: Space.xl,
    paddingTop: Space.sm,
    paddingBottom: Space.xxxl,
  },

  guestTitle: {
    ...Type.h1,
    color: Colors.textPrimary,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: Space.sm,
  },

  sectionTitle: {
    ...Type.bodyLg,
    color: Colors.textPrimary,
  },

  sectionTrailing: {
    ...Type.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },

  signOut: {
    alignItems: 'center',
    marginTop: Space.sm,
    paddingVertical: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },

  signOutPressed: {
    backgroundColor: Colors.surface,
  },

  signOutText: {
    ...Type.bodyMedium,
    color: Colors.negative,
  },
});
