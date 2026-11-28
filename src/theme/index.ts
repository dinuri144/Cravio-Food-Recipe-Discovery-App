import { lightColors, darkColors, ThemeColors } from './colors';
import { spacing, borderRadius } from './spacing';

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

export { lightColors, darkColors, spacing, borderRadius };
export type { ThemeColors };