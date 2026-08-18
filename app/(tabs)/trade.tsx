import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MarketHeader from '@/components/marketHeader';
import OpenOrders from '@/components/openOrders';
import OrderBook from '@/components/orderBook';
import OrderForm from '@/components/orderForm';

import { findMarket } from '@/data/markets';
import { MockOrder } from '@/data/mockOrders';
import { Colors } from '@/theme/theme';

export default function TradeScreen() {
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();

  const [orders, setOrders] = useState<MockOrder[]>([]);

  // Trade is a tab, so it can be opened with no params at all — fall back to
  // the default market instead of rendering an empty screen.
  const market = findMarket(symbol);

  const handleOrderCreated = (order: MockOrder) => {
    setOrders((currentOrders) => [order, ...currentOrders]);
  };

  const handleCancelOrder = (id: string) => {
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order.id !== id)
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <MarketHeader market={market} />

          <OrderBook />

          <OrderForm
            symbol={market.symbol}
            onOrderCreated={handleOrderCreated}
          />

          <OpenOrders orders={orders} onCancel={handleCancelOrder} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  flex: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },
});
