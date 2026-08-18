import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MarketRow from '@/components/market_rows';
import { MARKETS, Market } from '@/data/markets';
import { Colors } from '@/theme/theme';

type Filter = 'all' | 'favorites' | 'perps';

const FILTERS: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'favorites', label: 'Favorites' },
    { key: 'perps', label: 'Perps' },
];

export default function MarketScreen() {
    const [filter, setFilter] = useState<Filter>('all');
    const [query, setQuery] = useState('');
    const [markets, setMarkets] = useState<Market[]>(MARKETS);

    const toggleFavorite = (symbol: string) => {
        setMarkets((currentMarkets) =>
            currentMarkets.map((market) =>
                market.symbol === symbol
                    ? { ...market, favorite: !market.favorite }
                    : market
            )
        );
    };

    const openMarket = (symbol: string) => {
        router.push({
            pathname: '/trade',
            params: { symbol },
        });
    };

    const filteredMarkets = useMemo(() => {
        const search = query.trim().toLowerCase();

        return markets.filter((market) => {
            if (filter === 'favorites' && !market.favorite) return false;
            if (filter === 'perps' && market.type !== 'perp') return false;

            if (!search) return true;

            return (
                market.symbol.toLowerCase().includes(search) ||
                market.name.toLowerCase().includes(search)
            );
        });
    }, [markets, filter, query]);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.title}>Markets</Text>
                <Text style={styles.subtitle}>
                    {filteredMarkets.length} listed
                </Text>
            </View>

            <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search markets"
                placeholderTextColor={Colors.textTertiary}
                autoCapitalize="characters"
                autoCorrect={false}
                style={styles.search}
            />

            <View style={styles.filters}>
                {FILTERS.map(({ key, label }) => {
                    const active = filter === key;

                    return (
                        <Pressable
                            key={key}
                            onPress={() => setFilter(key)}
                            style={[styles.chip, active && styles.chipActive]}
                        >
                            <Text
                                style={active ? styles.activeFilter : styles.filter}
                            >
                                {label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            <View style={styles.listHeader}>
                <Text style={styles.listHeaderText}>Market</Text>
                <Text style={styles.listHeaderText}>Price / 24h</Text>
            </View>

            <FlatList
                data={filteredMarkets}
                keyExtractor={(market) => market.symbol}
                renderItem={({ item }) => (
                    <MarketRow
                        market={item}
                        onToggleFavorite={toggleFavorite}
                        onPress={openMarket}
                    />
                )}
                ListEmptyComponent={
                    <Text style={styles.empty}>No markets match that search.</Text>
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

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        paddingTop: 8,
    },

    title: {
        color: Colors.textPrimary,
        fontSize: 30,
        fontWeight: '700',
    },

    subtitle: {
        color: Colors.textTertiary,
        fontSize: 13,
    },

    search: {
        height: 44,
        marginTop: 16,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
        color: Colors.textPrimary,
        fontSize: 15,
    },

    filters: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 14,
    },

    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: Colors.surface,
    },

    chipActive: {
        backgroundColor: Colors.surfaceElevated,
    },

    activeFilter: {
        color: Colors.textPrimary,
        fontSize: 14,
        fontWeight: '700',
    },

    filter: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },

    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 22,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },

    listHeaderText: {
        fontSize: 11,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
    },

    listContent: {
        paddingBottom: 24,
    },

    empty: {
        marginTop: 32,
        textAlign: 'center',
        color: Colors.textSecondary,
        fontSize: 14,
    },
});
