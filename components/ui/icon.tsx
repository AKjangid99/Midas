import type { LucideIcon } from 'lucide-react-native';

import { Colors } from '@/theme/theme';

type IconProps = {
    icon: LucideIcon;
    size?: number;
    color?: string;
    strokeWidth?: number;
};

/** Lucide line icon with the app's default size, stroke and colour. */
export default function Icon({
    icon: Glyph,
    size = 20,
    color = Colors.textSecondary,
    strokeWidth = 1.5,
}: IconProps) {
    return <Glyph size={size} color={color} strokeWidth={strokeWidth} />;
}
