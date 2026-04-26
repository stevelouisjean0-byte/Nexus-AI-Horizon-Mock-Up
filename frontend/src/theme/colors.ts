// Design System - My Reading Buddy Light Theme
export const COLORS = {
  // Backgrounds
  bgPrimary: '#F8FAFF',
  bgSecondary: '#FFFFFF',
  bgCard: '#FFFFFF',
  bgCardAlt: '#F2F5FF',

  // Primary Accent
  primary: '#7C3AED',
  primaryLight: '#EDE9FE',
  primaryMuted: 'rgba(124, 58, 237, 0.12)',

  // Gold/Yellow Accent
  gold: '#F6C453',
  goldLight: '#FFF8E2',
  goldMuted: 'rgba(246, 196, 83, 0.2)',
  goldGlow: 'rgba(246, 196, 83, 0.28)',

  // Success Green
  green: '#34C759',
  greenLight: '#EAFBF0',
  greenMuted: 'rgba(52, 199, 89, 0.16)',

  // Error/Red
  red: '#FF6B6B',
  redLight: '#FFF1F1',
  redMuted: 'rgba(255, 107, 107, 0.16)',

  // Orange
  orange: '#FF9F43',
  orangeLight: '#FFF2E3',
  orangeMuted: 'rgba(255, 159, 67, 0.16)',

  // Purple Accent
  purple: '#7C3AED',
  purpleLight: '#EDE9FE',
  purpleMuted: 'rgba(124, 58, 237, 0.16)',
  indigo: '#6366F1',
  indigoLight: '#EEF2FF',

  // Text
  textPrimary: '#121826',
  textSecondary: '#4F5B7A',
  textMuted: '#8A93A8',
  textDisabled: '#BCC4D6',

  // Border / Divider
  border: '#E5EAF5',
  borderLight: '#EEF2FA',

  // Overlays
  overlay10: 'rgba(124, 58, 237, 0.08)',
  overlay15: 'rgba(124, 58, 237, 0.12)',
  overlay30: 'rgba(124, 58, 237, 0.2)',

  // Legacy aliases (keep to avoid breaking existing refs)
  white: '#FFFFFF',
  black: '#000000',
  buddyBlue: '#7C3AED',
  buddyBlueDark: '#6D28D9',
  buddyGreen: '#34C759',
  buddyGreenDark: '#28B24B',
  buddyYellow: '#F6C453',
  buddyYellowDark: '#D9A93F',
  readingDark: '#121826',
  warmBg: '#F8FAFF',
  slate100: '#FFFFFF',
  slate400: '#8A93A8',
  slate500: '#4F5B7A',
  red500: '#FF6B6B',
  green200: '#EAFBF0',
  sky800: '#7C3AED',
};

export const SHADOWS = {
  sm: {
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  md: {
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  lg: {
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 8,
  },
  gold: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 8,
  },
  blue: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  full: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};

export const FONTS = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
  black: '900' as const,
};
