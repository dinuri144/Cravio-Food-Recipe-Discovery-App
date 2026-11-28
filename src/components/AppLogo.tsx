import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { theme } from '../theme/theme';

interface AppLogoProps {
  size?: 'large' | 'compact';
  showTagline?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'compact',
  showTagline = false,
}) => {
  const isLarge = size === 'large';

  return (
    <View style={styles.container}>
      <View style={[styles.mark, isLarge && styles.largeMark]}>
        <Feather
          name="feather"
          size={isLarge ? 24 : 20}
          color={theme.colors.card}
        />
      </View>
      <View>
        <Text style={[styles.wordmark, isLarge && styles.largeWordmark]}>
          Cravio
        </Text>
        {showTagline ? (
          <Text style={styles.tagline}>Discover. Save. Cook.</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mark: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    marginRight: theme.spacing.sm,
  },
  largeMark: {
    width: 48,
    height: 48,
  },
  wordmark: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: -0.5,
  },
  largeWordmark: {
    fontSize: theme.typography.fontSize.xl,
  },
  tagline: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.xs,
    marginTop: theme.spacing.xs,
  },
});
