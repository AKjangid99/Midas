import { StyleSheet, Text, View } from 'react-native';

import CoinAvatar from '@/components/ui/coinAvatar';
import { usd } from '@/lib/format';
import { Colors, FontFamily, Space, Type } from '@/theme/theme';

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
    const formattedAmount = balance.amount.toLocaleString('en-US', {
        maximumFractionDigits: 4,
    });

    return (
        <View style={styles.row}>
            <CoinAvatar symbol={balance.asset} size={36} />

            <View style={styles.identity}>
                <Text style={styles.asset}>{balance.asset}</Text>
                <Text style={styles.name}>
                    {balance.collateral ? `${balance.name} · Collateral` : balance.name}
                </Text>
            </View>

            <View style={styles.amounts}>
                <Text style={styles.value}>{usd(balance.amount * balance.price)}</Text>
                <Text style={styles.amount}>
                    {formattedAmount} {balance.asset}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Space.md,
        paddingVertical: Space.md + 1,
    },

    identity: {
        flex: 1,
    },

    asset: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    name: {
        ...Type.small,
        marginTop: 3,
        color: Colors.textTertiary,
    },

    amounts: {
        alignItems: 'flex-end',
    },

    value: {
        ...Type.bodyLg,
        color: Colors.textPrimary,
    },

    amount: {
        fontFamily: FontFamily.mono,
        fontSize: 11,
        marginTop: 3,
        color: Colors.textTertiary,
    },
});
