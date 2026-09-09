import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import OrderForm from '@/components/orderForm';
import PriceChart from '@/components/priceChart';

import { useMarkets } from '@/contexts/markets';
import { usePortfolio } from '@/contexts/portfolio';
import { Colors } from '@/theme/theme';

export default function TradeScreen() {
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();
  const { find, loading } = useMarkets();
  const { placeOrder } = usePortfolio();

  const [formVisible, setFormVisible] = useState(false);

  const market = find(symbol);

  if (!market) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.center]} edges={['top']}>
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text style={styles.message}>No markets available.</Text>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.chart}>
        <PriceChart market={market} />
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.tradeButton,
            pressed && styles.tradeButtonPressed,
          ]}
          onPress={() => setFormVisible(true)}
          accessibilityRole="button"
        >
          <Text style={styles.tradeButtonText}>Trade</Text>
        </Pressable>
      </View>

      <OrderForm
        symbol={market.symbol}
        lastPrice={market.price}
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSubmit={placeOrder}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  message: {
    color: Colors.textSecondary,
    fontSize: 13,
  },

  chart: {
    flex: 1,
    paddingLeft: 16,
    paddingRight: 12,
    paddingTop: 12,
  },

  actions: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },

  tradeButton: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: Colors.accent,
  },

  tradeButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  tradeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
