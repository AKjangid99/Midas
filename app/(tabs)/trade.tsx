import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import OrderBook from '@/components/orderBook';
import OrderForm, { type OrderSide } from '@/components/orderForm';
import PriceChart from '@/components/priceChart';
import BookPreview from '@/components/trade/bookPreview';
import PriceSummary from '@/components/trade/priceSummary';
import TradeHeader from '@/components/trade/tradeHeader';
import Button from '@/components/ui/button';

import { useMarkets } from '@/contexts/markets';
import { usePortfolio } from '@/contexts/portfolio';
import { useOrderBook } from '@/hooks/use-orderbook';
import { useRequireSignIn } from '@/hooks/use-require-sign-in';
import { marketChange } from '@/lib/format';
import { Colors, Space, Type } from '@/theme/theme';

const MIN_CHART_HEIGHT = 200;

export default function TradeScreen() {



  const { symbol } = useLocalSearchParams<{ symbol?: string }>();


  const { find, loading, toggleFavorite } = useMarkets();


  const { placeOrder, balance } = usePortfolio();


  // usePortfolioPolling();

  const [formSide, setFormSide] = useState<OrderSide | null>(null);

  const requireSignIn = useRequireSignIn();

  const openTicket = (side: OrderSide) => requireSignIn(() => setFormSide(side));


  const [bookVisible, setBookVisible] = useState(false);

  const market = find(symbol);

  const { asks, bids } = useOrderBook(market?.symbol ?? '');

  if (!market) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.center]} edges={['top']}>
        {loading ? (
          <ActivityIndicator color={Colors.textSecondary} />
        ) : (
          <Text style={styles.message}>No markets available.</Text>
        )}
      </SafeAreaView>
    );
  }



  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.summary}>
        <TradeHeader market={market} onToggleFavorite={toggleFavorite} />
        <PriceSummary market={market} />
      </View>

      <View style={styles.chart}>
        <PriceChart market={market} />
      </View>

      <View style={styles.book}>
        <BookPreview
          bids={bids}
          asks={asks}
          lastPrice={market.price}
          onViewAll={() => setBookVisible(true)}
        />
      </View>

      <View style={styles.actions}>
        <Button title="Long" variant="long" style={styles.action} onPress={() => openTicket('buy')} />
        <Button title="Short" variant="short" style={styles.action} onPress={() => openTicket('sell')} />
      </View>

      <OrderForm
        symbol={market.symbol}
        lastPrice={market.price}
        available={balance.available}
        visible={formSide !== null}
        initialSide={formSide ?? 'buy'}
        onClose={() => setFormSide(null)}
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
    ...Type.body,
    color: Colors.textSecondary,
  },

  summary: {
    gap: Space.lg,
    paddingHorizontal: Space.xl,
    paddingTop: Space.sm,
    paddingBottom: Space.lg,
  },

  chart: {
    flex: 1,
    minHeight: MIN_CHART_HEIGHT,
  },

  book: {
    paddingHorizontal: Space.xl,
    paddingTop: Space.md,
  },

  actions: {
    flexDirection: 'row',
    gap: Space.sm + 2,
    paddingHorizontal: Space.xl,
    paddingTop: Space.md,
    paddingBottom: Space.md,
  },

  action: {
    flex: 1,
  },
});
