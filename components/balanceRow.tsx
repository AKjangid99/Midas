import { StyleSheet, Text, View } from 'react-native';

import { usd } from '@/lib/format';
import { Colors, FontFamily } from '@/theme/theme';

export type Holding = {
    asset: string;
    name: string;

    amount: number;
    /** Mark price in USD. */
    price: number;
    /** Whether the asset counts toward trading collateral. */
    collateral: boolean;
};

export default function BalanceRow({ balance }: { balance: Holding }) {
    return (
        <View style={styles.row}>
            <View style={styles.badge}>
                <Text style={styles.badgeText}>{balance.asset.slice(0, 3)}</Text>
            </View>

            <View style={styles.identity}>
                <Text style={styles.asset}>{balance.asset}</Text>
                <Text style={styles.name}>
                    {balance.collateral ? `${balance.name} · Collateral` : balance.name}
                </Text>
            </View>

            <View style={styles.amounts}>
                <Text style={styles.value}>{usd(balance.amount * balance.price)}</Text>
                <Text style={styles.amount}>
                    {balance.amount.toLocaleString('en-US', {
                        maximumFractionDigits: 4,
                    })}{' '}
                    {balance.asset}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },

    badge: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surfaceElevated,
    },

    badgeText: {
        fontFamily: FontFamily.semibold,
        fontSize: 11,
        color: Colors.textSecondary,
    },

    identity: {
        flex: 1,
        marginLeft: 12,
    },

    asset: {
        fontFamily: FontFamily.semibold,
        fontSize: 14,
        color: Colors.textPrimary,
    },

    name: {
        marginTop: 2,
        fontFamily: FontFamily.regular,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    amounts: {
        alignItems: 'flex-end',
    },

    value: {
        fontFamily: FontFamily.semibold,
        fontSize: 14,
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    amount: {
        marginTop: 2,
        fontFamily: FontFamily.regular,
        fontSize: 11,
        color: Colors.textSecondary,
        fontVariant: ['tabular-nums'],
    },
});
