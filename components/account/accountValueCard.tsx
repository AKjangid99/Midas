import { Plus } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';

import Amount from '@/components/ui/amount';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import { usd } from '@/lib/format';
import { Colors, Space, Type } from '@/theme/theme';

type AccountValueCardProps = {
    equity: number;
    unrealised: number;
    onDeposit: () => void;
};

/** Total account value, unrealised PnL and the Deposit action. */
export default function AccountValueCard({ equity, unrealised, onDeposit }: AccountValueCardProps) {
    const inProfit = unrealised >= 0;

    return (
        <Card style={styles.card}>
            <Text style={styles.label}>Total account value</Text>
            <Amount value={usd(equity)} style={styles.value} />

            <Text style={styles.pnlLine}>
                <Text style={{ color: inProfit ? Colors.positive : Colors.negative }}>
                    {inProfit ? '+' : '−'}
                    {usd(Math.abs(unrealised))}
                </Text>{' '}
                unrealised PnL
            </Text>

            <Button
                title="Deposit"
                variant="primary"
                icon={<Plus size={16} strokeWidth={2} color={Colors.onAccent} />}
                onPress={onDeposit}
                style={styles.deposit}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: Space.xl,
    },

    label: {
        ...Type.label,
        color: Colors.textTertiary,
    },

    value: {
        ...Type.display,
        fontSize: 38,
        marginTop: Space.xs + 2,
        color: Colors.textPrimary,
    },

    pnlLine: {
        ...Type.smallMedium,
        fontSize: 13,
        marginTop: Space.xs,
        color: Colors.textTertiary,
    },

    deposit: {
        marginTop: Space.xl,
    },
});
