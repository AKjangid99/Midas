import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import OrderForm from '@/components/orderForm';
import PriceChart from '@/components/priceChart';

import { findMarket } from '@/data/markets';
import { MockOrder } from '@/data/mockOrders';
import { Colors } from '@/theme/theme';

export default function TradeScreen() {
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();

  // Orders are kept for the session even though the chart screen no longer
  // lists them — the sheet still needs somewhere to hand them off.
  const [, setOrders] = useState<MockOrder[]>([]);
  const [formVisible, setFormVisible] = useState(false);

  // Trade is a tab, so it can be opened with no params at all — fall back to
  // the default market instead of rendering an empty screen.
  const market = findMarket(symbol);

  const handleOrderCreated = (order: MockOrder) => {
    setOrders((currentOrders) => [order, ...currentOrders]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* The chart owns the screen — everything else floats over or under it */}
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
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onOrderCreated={handleOrderCreated}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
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
