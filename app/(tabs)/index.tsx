import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import MarketRow from '@/components/market_rows';
import MarketsHeader from '@/components/markets/marketsHeader';
import TopMovers from '@/components/markets/topMovers';
import UnderlineTabs from '@/components/ui/underlineTabs';
import { useMarkets } from '@/contexts/markets';
import { useToast } from '@/contexts/toast';
import { marketChange } from '@/lib/format';
import { Market } from '@/lib/types';
import { Colors, Space, Type } from '@/theme/theme';

const TOP_MOVERS_COUNT = 3;

const ROW_REORDER = LinearTransition.duration(220).easing(Easing.out(Easing.cubic));

// Only perps are listed today; the tab row is here so the section reads as
// a category rather than a bare list.
const MARKET_TABS = [{ key: 'perps' as const, label: 'Perps' }];

/** Markets matching the search, with favourites first. */
function filterAndSort(markets: Market[], query: string): Market[] {
    const needle = query.trim().toUpperCase();

    const matches = needle
        ? markets.filter((m) => m.base.toUpperCase().includes(needle) || m.symbol.includes(needle))
        : markets;

    // Array.prototype.sort is stable, so the backend order is kept within each group.
    return [...matches].sort((a, b) => Number(b.favorite) - Number(a.favorite));
}

/** The markets with the largest absolute 24h move. */
function pickTopMovers(markets: Market[]): Market[] {
    return [...markets]
        .sort((a, b) => Math.abs(marketChange(b)) - Math.abs(marketChange(a)))
        .slice(0, TOP_MOVERS_COUNT);
}

export default function MarketScreen() {
    const { markets, loading, error, toggleFavorite } = useMarkets();
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const toast = useToast();

    useEffect(() => {
        if (error) toast.show({ variant: 'error', title: "Couldn't load markets", detail: error });
    }, [error, toast]);

    const visibleMarkets = useMemo(() => filterAndSort(markets, query), [markets, query]);
    const topMovers = useMemo(() => pickTopMovers(markets), [markets]);

    const openMarket = useCallback((symbol: string) => {
        router.push({ pathname: '/trade', params: { symbol } });
    }, []);

    const toggleSearch = () => {
        setSearchOpen((open) => !open);
        setQuery('');
    };


    const listHeader = (
        <View style={styles.header}>
            <MarketsHeader
                searchOpen={searchOpen}
                query={query}
                onQueryChange={setQuery}
                onToggleSearch={toggleSearch}
            />

            {!searchOpen && <TopMovers markets={topMovers} onPress={openMarket} />}

            <View style={styles.listHeading}>
                <UnderlineTabs tabs={MARKET_TABS} value="perps" />

                <View style={styles.columnLabels}>
                    <Text style={styles.columnLabel}>Market</Text>
                    <Text style={styles.columnLabel}>Price / 24h</Text>
                </View>
            </View>
        </View>
    );

    const emptyState = (
        <View style={styles.empty}>
            {loading ? (
                <ActivityIndicator color={Colors.textSecondary} />
            ) : (
                <Text style={styles.emptyText}>
                    {query ? `No markets match "${query}".` : (error ?? 'No markets available.')}
                </Text>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <FlatList
                data={visibleMarkets}
                keyExtractor={(market) => market.symbol}
                renderItem={({ item, index }) => (
                    <Animated.View
                        entering={FadeIn.duration(200).delay(Math.min(index, 8) * 25)}
                        layout={ROW_REORDER}
                    >
                        <MarketRow
                            market={item}
                            onToggleFavorite={toggleFavorite}
                            onPress={openMarket}
                        />
                    </Animated.View>
                )}
                ListHeaderComponent={listHeader}
                ListEmptyComponent={emptyState}
                keyboardShouldPersistTaps="handled"
                bounces={false}
                overScrollMode="never"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    listContent: {
        paddingBottom: Space.xxl,
    },

    header: {
        gap: Space.xl,
    },

    listHeading: {
        paddingHorizontal: Space.xl,
    },

    columnLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: Space.md,
        paddingBottom: Space.xs,
    },

    columnLabel: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    empty: {
        marginTop: 48,
        alignItems: 'center',
    },

    emptyText: {
        ...Type.body,
        color: Colors.textSecondary,
    },
});
