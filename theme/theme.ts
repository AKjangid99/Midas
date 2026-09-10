import type { TextStyle } from 'react-native';

// Graphite dark palette with a champagne accent. Up/down are muted sage and
// clay so the numbers read as information rather than alarms.
export const Colors = {
  background: '#0B0C0F',
  surface: '#121419',
  surfaceElevated: '#171A20',
  surface3: '#1F232A',
  border: 'rgba(255,255,255,0.06)',
  borderStrong: 'rgba(255,255,255,0.10)',

  textPrimary: '#ECEAE4',
  textSecondary: '#9A9890',
  textTertiary: '#5F5E59',

  accent: '#C9B68C',
  accentSoft: 'rgba(201,182,140,0.12)',
  accentLine: 'rgba(201,182,140,0.28)',
  onAccent: '#16130C',

  positive: '#5DAA88',
  negative: '#D26B6B',
  positiveSoft: 'rgba(93,170,136,0.12)',
  negativeSoft: 'rgba(210,107,107,0.12)',

  // Solid Long/Short fills — deeper than the text colours so white text holds.
  buttonLong: '#3A8266',
  buttonShort: '#A65454',
  onButton: '#F4F6F3',

  star: '#C9B68C',
  overlay: 'rgba(5,6,8,0.62)',

  chartUp: '#5DAA88',
  chartDown: '#D26B6B',
  chartGrid: 'rgba(255,255,255,0.04)',
} as const;

// Font family names as registered with expo-font in app/_layout.tsx.
export const FontFamily = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semibold: 'Geist_600SemiBold',
  mono: 'GeistMono_400Regular',
  monoMedium: 'GeistMono_500Medium',
} as const;

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

// Custom fonts carry their weight in the family name, so presets set the
// family rather than fontWeight (which Android ignores for custom fonts).
export const Type = {
  display: { fontFamily: FontFamily.medium, fontSize: 40, letterSpacing: -1.6, fontVariant: tabular },
  displaySm: { fontFamily: FontFamily.medium, fontSize: 34, letterSpacing: -1.2, fontVariant: tabular },
  h1: { fontFamily: FontFamily.medium, fontSize: 28, letterSpacing: -0.8 },
  title: { fontFamily: FontFamily.medium, fontSize: 17, letterSpacing: -0.3 },
  bodyLg: { fontFamily: FontFamily.medium, fontSize: 15, letterSpacing: -0.15, fontVariant: tabular },
  body: { fontFamily: FontFamily.regular, fontSize: 14, fontVariant: tabular },
  bodyMedium: { fontFamily: FontFamily.medium, fontSize: 14, fontVariant: tabular },
  small: { fontFamily: FontFamily.regular, fontSize: 12, fontVariant: tabular },
  smallMedium: { fontFamily: FontFamily.medium, fontSize: 12, fontVariant: tabular },
  caption: { fontFamily: FontFamily.medium, fontSize: 11 },
  label: {
    fontFamily: FontFamily.monoMedium,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  mono: { fontFamily: FontFamily.mono, fontSize: 12, fontVariant: tabular },
} satisfies Record<string, TextStyle>;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 999,
} as const;

export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;
