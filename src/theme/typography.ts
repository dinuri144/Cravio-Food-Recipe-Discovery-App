export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 36,
};

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const typography = {
  fontSize,
  fontWeight,
  lineHeight: {
    body: 24,
    heading: 36,
    display: 44,
  },
};
