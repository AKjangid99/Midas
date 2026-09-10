import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/theme/theme';

type ChipProps = {
    label: string;
    tone?: 'neutral' | 'accent';
    style?: StyleProp<ViewStyle>;
};

/** Small outlined mono label, e.g. "10× Cross". */
export default function Chip({ label, tone = 'neutral', style }: ChipProps) {
    const accent = tone === 'accent';

    return (
        <View style={[styles.chip, accent && styles.accent, style]}>
            <Text style={[styles.text, accent && styles.accentText]}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: Colors.borderStrong,
        alignSelf: 'flex-start',
    },

    accent: {
        borderColor: Colors.accentLine,
    },

    text: {
        fontFamily: FontFamily.monoMedium,
        fontSize: 10,
        color: Colors.textSecondary,
    },

    accentText: {
        color: Colors.accent,
    },
});
