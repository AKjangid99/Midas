import { router } from 'expo-router';
import { useState } from 'react';
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import MarketRow from '@/components/market_rows';
import { Colors } from '@/theme/theme';

export type Market = {
    symbol: string;
    name: string;
    price: string;
    change: string;
    favorite: boolean;
    type: 'perp' | 'spot';
};

const initialMarkets: Market[] = [
    {
        symbol: 'BTC-PERP',
        name: 'Bitcoin',
        price: '$105,230',
        change: '+1.24%',
        favorite: true,
        type: 'perp',
    },
    {
        symbol: 'ETH-PERP',
        name: 'Ethereum',
        price: '$4,210',
        change: '-0.32%',
        favorite: false,
        type: 'perp',
    },
    {
        symbol: 'SOL-PERP',
        name: 'Solana',
        price: '$182',
        change: '+2.18%',
        favorite: true,
        type: 'perp',
    },
    {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: '$105,230',
        change: '+1.24%',
        favorite: false,
        type: 'spot',
    },
];

export default function MarketScreen() {
    const [filter, setFilter] = useState<
        'all' | 'favorites' | 'perps'
    >('all');

    const [markets, setMarkets] = useState<Market[]>(initialMarkets);

    const toggleFavorite = (symbol: string) => {
        setMarkets((currentMarkets) =>
            currentMarkets.map((market) =>
                market.symbol === symbol
                    ? {
                        ...market,
                        favorite: !market.favorite,
                    }
                    : market
            )
        );
    };

    const openMarket = (symbol: string) => {
        router.push({
            pathname: '/trade',
            params: {
                symbol,
            },
        });
    };

    const filteredMarkets = markets.filter((market) => {
        if (filter === 'favorites') {
            return market.favorite;
        }

        if (filter === 'perps') {
            return market.type === 'perp';
        }

        return true;
    });

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Markets</Text>
            </View>

            {/* Filters */}
            <View style={styles.filters}>
                <Pressable onPress={() => setFilter('all')}>
                    <Text
                        style={
                            filter === 'all'
                                ? styles.activeFilter
                                : styles.filter
                        }
                    >
                        All
                    </Text>
                </Pressable>

                <Pressable onPress={() => setFilter('favorites')}>
                    <Text
                        style={
                            filter === 'favorites'
                                ? styles.activeFilter
                                : styles.filter
                        }
                    >
                        Favorites
                    </Text>
                </Pressable>

                <Pressable onPress={() => setFilter('perps')}>
                    <Text
                        style={
                            filter === 'perps'
                                ? styles.activeFilter
                                : styles.filter
                        }
                    >
                        Perps
                    </Text>
                </Pressable>
            </View>


            <Text style={styles.sectionTitle}>Markets</Text>

            {/* Market List */}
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
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 20,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    title: {
        color: Colors.textPrimary,
        fontSize: 30,
        fontWeight: '700',
    },

    filters: {
        flexDirection: 'row',
        gap: 24,
        marginTop: 24,
    },

    activeFilter: {
        color: Colors.textPrimary,
        fontSize: 16,
        fontWeight: '700',
    },

    filter: {
        fontSize: 16,
        color: '#888',
    },

    sectionTitle: {
        marginTop: 28,
        marginBottom: 8,
        fontSize: 18,
        fontWeight: '600',
    },
});