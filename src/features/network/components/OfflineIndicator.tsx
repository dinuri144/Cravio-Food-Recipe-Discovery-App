import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { theme } from '../../../theme/theme';
import { useConnectivity } from '../useConnectivity';

export const OfflineIndicator: React.FC = () => {
  const { status } = useConnectivity();

  if (status !== 'offline') {
    return null;
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="text"
      style={styles.container}
    >
      <Feather name="wifi-off" size={14} color={theme.colors.darkGreen} />
      <Text style={styles.label}>You’re offline</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.softSurface,
    borderRadius: theme.borderRadius.full,
    flexDirection: 'row',
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  label: {
    color: theme.colors.darkGreen,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.semibold,
    marginLeft: theme.spacing.xs,
  },
});
