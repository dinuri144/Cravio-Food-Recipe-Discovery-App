import React, { type ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { AppLogo } from '../../../components/AppLogo';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { theme } from '../../../theme/theme';

interface AuthLayoutProps {
  title: string;
  description: string;
  footerPrompt: string;
  footerAction: string;
  onFooterPress: () => void;
  onBackPress: () => void;
  children: ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  description,
  footerPrompt,
  footerAction,
  onFooterPress,
  onBackPress,
  children,
}) => (
  <ScreenContainer contentContainerStyle={styles.content}>
    <View style={styles.backRow}>
      <TouchableOpacity
        accessibilityRole="button"
        onPress={onBackPress}
        style={styles.backButton}
      >
        <Feather
          name="arrow-left"
          size={18}
          color={theme.colors.textSecondary}
        />
        <Text style={styles.backText}>Back to intro</Text>
      </TouchableOpacity>
    </View>
    <AppLogo />
    <View style={styles.heading}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
    <View>{children}</View>
    <View style={styles.footer}>
      <Text style={styles.footerPrompt}>{footerPrompt}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        hitSlop={8}
        onPress={onFooterPress}
      >
        <Text style={styles.footerAction}>{footerAction}</Text>
      </TouchableOpacity>
    </View>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  backRow: {
    minHeight: 40,
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
  },
  backButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingRight: theme.spacing.sm,
  },
  backText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginLeft: theme.spacing.sm,
  },
  heading: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xl,
    lineHeight: theme.typography.lineHeight.heading,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: -0.5,
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.body,
    marginTop: theme.spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  footerPrompt: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginRight: theme.spacing.xs,
  },
  footerAction: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.bold,
  },
});
