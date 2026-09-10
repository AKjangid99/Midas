import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import MarketRow from '@/components/market_rows';
import { useMarkets } from '@/contexts/markets';
import { Colors, FontFamily } from '@/theme/theme';

export default function MarketScreen() {
    const { markets, loading, error, refresh, toggleFavorite } = useMarkets();
    const [refreshing, setRefreshing] = useState(false);

    const openMarket = useCallback((symbol: string) => {
        router.push({ pathname: '/trade', params: { symbol } });
    }, []);

    const handleRefresh = async () => {
        setRefreshing(true);
        await refresh();
        setRefreshing(false);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <FlatList
                data={markets}
                keyExtractor={(market) => market.symbol}
                renderItem={({ item, index }) => (
                    <Animated.View
                        entering={FadeIn.duration(200).delay(Math.min(index, 8) * 25)}
                        layout={LinearTransition.springify().damping(18)}
                    >
                        <MarketRow
                            market={item}
                            onToggleFavorite={toggleFavorite}
                            onPress={openMarket}
                        />
                    </Animated.View>
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        {loading ? (
                            <ActivityIndicator />
                        ) : (
                            <Text style={styles.emptyText}>
                                {error ?? 'No markets available.'}
                            </Text>
                        )}
                    </View>
                }
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor={Colors.textSecondary}
                    />
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        backgroundColor: Colors.background,
    },

    listContent: {
        paddingTop: 8,
        paddingBottom: 24,
    },

    empty: {
        marginTop: 48,
        alignItems: 'center',
    },

    emptyText: {
        color: Colors.textSecondary,
        fontFamily: FontFamily.regular,
        fontSize: 13,
    },
});
