import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../theme/theme';

export const HomeTabScreen: React.FC = () => (
  <SafeAreaView edges={['top']} style={styles.safeArea}>
    <View style={styles.content}>
      <Text style={styles.title}>Welcome to Cravio</Text>
      <Text style={styles.description}>
        Your recipe discovery experience will appear here.
      </Text>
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
    textAlign: 'center',
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.body,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
});
