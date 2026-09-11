import { Search, X } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import Icon from '@/components/ui/icon';
import { Colors, Radius, Space, Type } from '@/theme/theme';

const ICON_BUTTON_SIZE = 38;

type MarketsHeaderProps = {
    searchOpen: boolean;
    query: string;
    onQueryChange: (query: string) => void;
    onToggleSearch: () => void;
};

/** Screen title with a search button that reveals an inline filter field. */
export default function MarketsHeader({
    searchOpen,
    query,
    onQueryChange,
    onToggleSearch,
}: MarketsHeaderProps) {
    return (
        <View style={styles.container}>
            <View style={styles.titleRow}>
                <View>
                    <Text style={styles.caption}>Perpetuals · 24h</Text>
                    <Text style={styles.title}>Markets</Text>
                </View>

                <Pressable
                    style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
                    onPress={onToggleSearch}
                    accessibilityRole="button"
                    accessibilityLabel={searchOpen ? 'Close search' : 'Search markets'}
                >
                    <Icon icon={searchOpen ? X : Search} size={18} />
                </Pressable>
            </View>

            {searchOpen && (
                <View style={styles.searchField}>
                    <Icon icon={Search} size={16} color={Colors.textTertiary} />
                    <TextInput
                        style={styles.searchInput}
                        value={query}
                        onChangeText={onQueryChange}
                        placeholder="Search markets"
                        placeholderTextColor={Colors.textTertiary}
                        autoFocus
                        autoCapitalize="characters"
                        autoCorrect={false}
                        returnKeyType="search"
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Space.xl,
        paddingTop: Space.sm,
        gap: Space.lg,
    },

    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    caption: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    title: {
        ...Type.h1,
        marginTop: Space.xs,
        color: Colors.textPrimary,
    },

    iconButton: {
        width: ICON_BUTTON_SIZE,
        height: ICON_BUTTON_SIZE,
        borderRadius: ICON_BUTTON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    iconButtonPressed: {
        backgroundColor: Colors.surface3,
    },

    searchField: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.sm,
        height: 40,
        paddingHorizontal: Space.md,
        borderRadius: Radius.md,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    searchInput: {
        ...Type.body,
        flex: 1,
        color: Colors.textPrimary,
        paddingVertical: 0,
    },
});
