import { lightColors, darkColors, type ThemeColors } from './colors';
import { spacing, borderRadius } from './spacing';
import { fontSize, fontWeight, typography } from './typography';
import { theme } from './theme';

export {
  lightColors,
  darkColors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
  typography,
  theme,
};
export type { ThemeColors } from './colors';
export type { ThemeTokens } from './theme';

export interface AppTheme {
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
}

export const createTheme = (isDark: boolean): AppTheme => ({
  isDark,
  colors: isDark ? darkColors : lightColors,
  spacing,
  borderRadius,
});
