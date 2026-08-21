import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View
} from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import MarketRow from '@/components/market_rows';
import {
    Market,
    MARKETS,
    parseChange,
    parseCompact
} from '@/data/markets';
import { Colors } from '@/theme/theme';

type Filter = 'all' | 'favorites' | 'perps' | 'spot' | 'gainers' | 'losers';
type SortKey = 'volume' | 'change' | 'price' | 'name';

const FILTERS: { key: Filter; label: string; icon?: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'all', label: 'All' },
    { key: 'favorites', label: 'Favorites', icon: 'star' },
    { key: 'perps', label: 'Perps' },
    { key: 'spot', label: 'Spot' },
    { key: 'gainers', label: 'Gainers', icon: 'trending-up' },
    { key: 'losers', label: 'Losers', icon: 'trending-down' },
];

const SORTS: { key: SortKey; label: string }[] = [
    { key: 'volume', label: 'Volume' },
    { key: 'change', label: '24h' },
    { key: 'price', label: 'Price' },
    { key: 'name', label: 'Name' },
];

function matchesFilter(market: Market, filter: Filter) {
    switch (filter) {
        case 'favorites':
            return market.favorite;
        case 'perps':
            return market.type === 'perp';
        case 'spot':
            return market.type === 'spot';
        case 'gainers':
            return parseChange(market.change) > 0;
        case 'losers':
            return parseChange(market.change) < 0;
        default:
            return true;
    }
}

function sortValue(market: Market, key: SortKey) {
    switch (key) {
        case 'change':
            return parseChange(market.change);
        case 'price':
            return parseCompact(market.price);
        case 'name':
            return market.base;
        default:
            return parseCompact(market.volume);
    }
}

function Stat({
    label,
    value,
    tone,
}: {
    label: string;
    value: string;
    tone?: 'up' | 'down';
}) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text
                style={[
                    styles.statValue,
                    tone === 'up' && styles.up,
                    tone === 'down' && styles.down,
                ]}
            >
                {value}
            </Text>
        </View>
    );
}

export default function MarketScreen() {
    const [filter, setFilter] = useState<Filter>('all');
    const [query, setQuery] = useState('');
    const [markets, setMarkets] = useState<Market[]>(MARKETS);
    const [sort, setSort] = useState<SortKey>('volume');
    const [descending, setDescending] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const toggleFavorite = useCallback((symbol: string) => {
        setMarkets((currentMarkets) =>
            currentMarkets.map((market) =>
                market.symbol === symbol
                    ? { ...market, favorite: !market.favorite }
                    : market
            )
        );
    }, []);

    const openMarket = useCallback((symbol: string) => {
        router.push({ pathname: '/trade', params: { symbol } });
    }, []);

    // Tapping the active sort flips its direction, like a table header.
    const chooseSort = (key: SortKey) => {
        if (key === sort) {
            setDescending((current) => !current);
            return;
        }

        setSort(key);
        setDescending(key !== 'name');
    };

    // No backend yet — the pull gesture just re-seats the list.
    const refresh = () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 700);
    };

    const visibleMarkets = useMemo(() => {
        const search = query.trim().toLowerCase();

        const filtered = markets.filter((market) => {
            if (!matchesFilter(market, filter)) return false;
            if (!search) return true;

            return (
                market.symbol.toLowerCase().includes(search) ||
                market.name.toLowerCase().includes(search)
            );
        });

        return filtered.sort((a, b) => {
            const left = sortValue(a, sort);
            const right = sortValue(b, sort);

            const order =
                typeof left === 'string' && typeof right === 'string'
                    ? left.localeCompare(right)
                    : Number(left) - Number(right);

            return descending ? -order : order;
        });
    }, [markets, filter, query, sort, descending]);

    const summary = useMemo(() => {
        const volume = markets.reduce(
            (total, market) => total + parseCompact(market.volume),
            0
        );

        const changes = markets.map((market) => parseChange(market.change));
        const gainers = changes.filter((value) => value > 0).length;

        const average =
            changes.reduce((total, value) => total + value, 0) / (changes.length || 1);

        return { volume, gainers, losers: changes.length - gainers, average };
    }, [markets]);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Markets</Text>
                    {/* <Text style={styles.subtitle}>
                        {visibleMarkets.length} of {markets.length} listed
                    </Text> */}
                </View>

                <View style={styles.live}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>LIVE</Text>
                </View>
            </View>

            {/* Board summary */}
            {/* <View style={styles.stats}>
                <Stat label="24h Volume" value={formatCompact(summary.volume)} />
                <View style={styles.statDivider} />
                <Stat
                    label="Avg 24h"
                    value={`${summary.average >= 0 ? '+' : ''}${summary.average.toFixed(2)}%`}
                    tone={summary.average >= 0 ? 'up' : 'down'}
                />
                <View style={styles.statDivider} />
                <Stat
                    label="Gainers / Losers"
                    value={`${summary.gainers} / ${summary.losers}`}
                />
            </View> */}

            {/* Search */}
            {/* <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textTertiary} />

                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search markets"
                    placeholderTextColor={Colors.textTertiary}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    style={styles.searchInput}
                    returnKeyType="search"
                />

                {query.length > 0 && (
                    <Pressable
                        onPress={() => setQuery('')}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel="Clear search"
                    >
                        <Ionicons
                            name="close-circle"
                            size={16}
                            color={Colors.textTertiary}
                        />
                    </Pressable>
                )}
            </View> */}

            {/* Filters */}
            {/* <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filters}
            >
                {FILTERS.map(({ key, label, icon }) => {
                    const active = filter === key;

                    return (
                        <Pressable
                            key={key}
                            onPress={() => setFilter(key)}
                            style={[styles.chip, active && styles.chipActive]}
                            accessibilityRole="button"
                        >
                            {icon && (
                                <Ionicons
                                    name={icon}
                                    size={12}
                                    color={active ? Colors.textPrimary : Colors.textSecondary}
                                />
                            )}
                            <Text style={active ? styles.activeFilter : styles.filter}>
                                {label}
                            </Text>
                        </Pressable>
                    );
                })}
            </ScrollView> */}

            {/* Sort bar */}
            {/* <View style={styles.sortRow}>
                <Text style={styles.sortLabel}>Sort</Text>

                {SORTS.map(({ key, label }) => {
                    const active = sort === key;

                    return (
                        <Pressable
                            key={key}
                            onPress={() => chooseSort(key)}
                            style={styles.sortButton}
                            accessibilityRole="button"
                            accessibilityLabel={`Sort by ${label}`}
                        >
                            <Text style={active ? styles.sortTextActive : styles.sortText}>
                                {label}
                            </Text>

                            {active && (
                                <Ionicons
                                    name={descending ? 'arrow-down' : 'arrow-up'}
                                    size={11}
                                    color={Colors.textPrimary}
                                />
                            )}
                        </Pressable>
                    );
                })}
            </View> */}

            <FlatList
                data={visibleMarkets}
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
                        <Ionicons
                            name="search-outline"
                            size={26}
                            color={Colors.textTertiary}
                        />
                        <Text style={styles.emptyTitle}>No markets found</Text>
                        <Text style={styles.emptyText}>
                            Try a different search or clear the filter.
                        </Text>
                    </View>
                }
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        tintColor={Colors.textSecondary}
                    />
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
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
        alignItems: 'center',
        paddingTop: 8,
    },

    title: {
        color: Colors.textPrimary,
        fontSize: 30,
        fontWeight: '700',
        letterSpacing: -0.5,
    },

    subtitle: {
        marginTop: 2,
        color: Colors.textTertiary,
        fontSize: 12,
    },

    live: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: Colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
    },

    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.positive,
    },

    liveText: {
        color: Colors.textSecondary,
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.6,
    },

    stats: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 14,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: Colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
    },

    stat: {
        flex: 1,
        gap: 3,
    },

    statDivider: {
        width: StyleSheet.hairlineWidth,
        alignSelf: 'stretch',
        marginHorizontal: 10,
        backgroundColor: Colors.border,
    },

    statLabel: {
        color: Colors.textTertiary,
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    statValue: {
        color: Colors.textPrimary,
        fontSize: 14,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },

    up: {
        color: Colors.positive,
    },

    down: {
        color: Colors.negative,
    },

    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 42,
        marginTop: 12,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    searchInput: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: 15,
        padding: 0,
    },

    filters: {
        gap: 8,
        paddingVertical: 12,
        paddingRight: 8,
    },

    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 13,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: Colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.border,
    },

    chipActive: {
        backgroundColor: Colors.surfaceElevated,
        borderColor: Colors.textTertiary,
    },

    activeFilter: {
        color: Colors.textPrimary,
        fontSize: 13,
        fontWeight: '700',
    },

    filter: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textSecondary,
    },

    sortRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingBottom: 10,
    },

    sortLabel: {
        color: Colors.textTertiary,
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    sortButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },

    sortText: {
        color: Colors.textSecondary,
        fontSize: 12,
        fontWeight: '600',
    },

    sortTextActive: {
        color: Colors.textPrimary,
        fontSize: 12,
        fontWeight: '800',
    },

    listContent: {
        paddingBottom: 24,
    },

    empty: {
        marginTop: 48,
        alignItems: 'center',
        gap: 6,
    },

    emptyTitle: {
        color: Colors.textPrimary,
        fontSize: 15,
        fontWeight: '700',
    },

    emptyText: {
        color: Colors.textSecondary,
        fontSize: 13,
    },
});
