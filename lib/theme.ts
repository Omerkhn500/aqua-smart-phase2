import { StyleSheet } from 'react-native';

// Brand palette carried over from Phase 1: ocean blues + teal, with
// green/amber/red status colors.
export const colors = {
  deepBlue: '#0A2A43',
  ocean: '#0E6BA8',
  teal: '#14B8A6',
  good: '#22C55E',
  warn: '#F59E0B',
  danger: '#EF4444',
  // dark theme surfaces
  bgDark: '#06151F',
  cardDark: 'rgba(255,255,255,0.06)',
  borderDark: 'rgba(255,255,255,0.12)',
  textDark: '#E6F3F8',
  textDimDark: '#8FB0C2',
  // light theme surfaces
  bgLight: '#EAF6FA',
  cardLight: 'rgba(255,255,255,0.75)',
  borderLight: 'rgba(10,42,67,0.10)',
  textLight: '#0A2A43',
  textDimLight: '#4A6B80',
};

export function useTheme(mode: 'light' | 'dark') {
  const dark = mode === 'dark';
  return {
    dark,
    bg: dark ? colors.bgDark : colors.bgLight,
    card: dark ? colors.cardDark : colors.cardLight,
    border: dark ? colors.borderDark : colors.borderLight,
    text: dark ? colors.textDark : colors.textLight,
    textDim: dark ? colors.textDimDark : colors.textDimLight,
    accent: colors.teal,
    primary: colors.ocean,
  };
}

export type Theme = ReturnType<typeof useTheme>;

export const radius = 16;
export const spacing = (n: number) => n * 8;

export const sharedStyles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  button: {
    borderRadius: 16,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 50,
    fontSize: 15,
  },
});
