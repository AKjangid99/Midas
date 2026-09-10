import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import OrderBook from '@/components/orderBook';
import OrderForm from '@/components/orderForm';
import PriceChart from '@/components/priceChart';

import { useMarkets } from '@/contexts/markets';
import { usePortfolio } from '@/contexts/portfolio';
import { useOrderBook } from '@/hooks/use-orderbook';
import { marketChange } from '@/lib/format';
import { Colors, FontFamily } from '@/theme/theme';

export default function TradeScreen() {
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();
  const { find, loading } = useMarkets();
  const { placeOrder } = usePortfolio();

  const [formVisible, setFormVisible] = useState(false);
  const [bookVisible, setBookVisible] = useState(false);

  const market = find(symbol);
  const { asks, bids } = useOrderBook(market?.symbol ?? '');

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
            styles.bookButton,
            pressed && styles.bookButtonPressed,
          ]}
          onPress={() => setBookVisible(true)}
          accessibilityRole="button"
        >
          <Text style={styles.bookButtonText}>Order Book</Text>
        </Pressable>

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

      <OrderBook
        symbol={market.symbol}
        lastPrice={market.price}
        isPositive={marketChange(market) >= 0}
        asks={asks}
        bids={bids}
        visible={bookVisible}
        onClose={() => setBookVisible(false)}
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
    fontFamily: FontFamily.regular,
    fontSize: 13,
  },

  chart: {
    flex: 1,
    paddingLeft: 16,
    paddingRight: 12,
    paddingTop: 12,
  },

  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },

  tradeButton: {
    flex: 1,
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
    color: Colors.onAccent,
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    letterSpacing: 0.3,
  },

  bookButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  bookButtonPressed: {
    opacity: 0.7,
  },

  bookButtonText: {
    color: Colors.textPrimary,
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    letterSpacing: 0.3,
  },
});
