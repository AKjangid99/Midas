import { StyleSheet, Text, View } from 'react-native';

import { MockBalance, balanceValue } from '@/data/mockAccount';
import { Colors } from '@/theme/theme';

function usd(value: number) {
    return `$${value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

/** One asset held in the account, with its USD valuation at mark. */
export default function BalanceRow({ balance }: { balance: MockBalance }) {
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
                <Text style={styles.value}>{usd(balanceValue(balance))}</Text>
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
        fontSize: 11,
        fontWeight: '700',
        color: Colors.textSecondary,
    },

    identity: {
        flex: 1,
        marginLeft: 12,
    },

    asset: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textPrimary,
    },

    name: {
        marginTop: 2,
        fontSize: 11,
        color: Colors.textTertiary,
    },

    amounts: {
        alignItems: 'flex-end',
    },

    value: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },

    amount: {
        marginTop: 2,
        fontSize: 11,
        color: Colors.textSecondary,
        fontVariant: ['tabular-nums'],
    },
});
