import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

// Flat dark palette — used by the markets/trade screens
export const Colors = {
  background: '#000000',
  surface: '#111114',
  surfaceElevated: '#1C1C1F',
  border: '#26262B',

  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E93',
  textTertiary: '#5B5B5F',

  accent: '#3B82F6',
  positive: '#22C55E',
  negative: '#EF4444',
  star: '#FACC15',

  // Candlestick palette — cooler than the UI green so the chart reads as its
  // own surface rather than another accent.
  chartUp: '#26C6A0',
  chartDown: '#EF5350',
  chartGrid: '#1A1A1E',
} as const;

// Expo default light/dark theme — used by ThemedText/ThemedView/useThemeColor
export const ThemeColors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});