import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { MainStackScreenProps } from '../../../navigation/types';
import { theme } from '../../../theme/theme';

type Props = MainStackScreenProps<'RecipeDetails'>;

export const RecipeDetailsScreen: React.FC<Props> = ({ route }) => (
  <SafeAreaView style={styles.safeArea}>
    <View style={styles.content}>
      <Text style={styles.title}>Recipe details</Text>
      <Text style={styles.recipeId}>Recipe ID: {route.params.recipeId}</Text>
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  title: {
    color: theme.colors.darkGreen,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
  },
  recipeId: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    marginTop: theme.spacing.sm,
  },
});
