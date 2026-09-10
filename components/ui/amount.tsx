import { Text, type StyleProp, type TextStyle } from 'react-native';

import { Colors } from '@/theme/theme';

type AmountProps = {
    /** Already formatted, e.g. "$26,546.25". */
    value: string;
    style?: StyleProp<TextStyle>;
    dimColor?: string;
};

/** Money or price text with the decimals dimmed: $26,546 + .25 */
export default function Amount({ value, style, dimColor = Colors.textTertiary }: AmountProps) {
    const dot = value.lastIndexOf('.');
    if (dot === -1) return <Text style={style}>{value}</Text>;

    return (
        <Text style={style}>
            {value.slice(0, dot)}
            <Text style={{ color: dimColor }}>{value.slice(dot)}</Text>
        </Text>
    );
}
