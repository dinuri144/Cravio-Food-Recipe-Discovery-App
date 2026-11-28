import { lightColors } from './colors';
import { borderRadius, spacing } from './spacing';
import { typography } from './typography';

export const theme = {
  colors: lightColors,
  typography,
  spacing,
  borderRadius,
  shadows: {
    card: {
      shadowColor: lightColors.darkGreen,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 18,
      elevation: 4,
    },
  },
} as const;

export type ThemeTokens = typeof theme;
