import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { AppLogo } from '../../../components/AppLogo';
import { CustomButton } from '../../../components/CustomButton';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { theme } from '../../../theme/theme';

interface SplashScreenProps {
  onLogin: () => void;
  onRegister: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onLogin,
  onRegister,
}) => {
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 650,
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  return (
    <ScreenContainer contentContainerStyle={styles.content}>
      <Animated.View
        style={[
          styles.body,
          {
            opacity: entrance,
            transform: [
              {
                translateY: entrance.interpolate({
                  inputRange: [0, 1],
                  outputRange: [theme.spacing.md, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.brand}>
          <AppLogo size="large" showTagline />
        </View>

        <View
          accessible
          accessibilityLabel="A fresh salad in a serving bowl"
          style={styles.illustration}
        >
          <View style={styles.halo} />
          <View style={styles.plateOuter}>
            <View style={styles.plateInner}>
              <View style={styles.saladBowl}>
                <Text style={styles.foodEmoji}>🥗</Text>
              </View>
            </View>
          </View>
          <View style={[styles.floatBadge, styles.topBadge]}>
            <Feather name="heart" size={18} color={theme.colors.primary} />
          </View>
          <View style={[styles.floatBadge, styles.sideBadge]}>
            <Feather name="sun" size={18} color={theme.colors.accent} />
          </View>
          <View style={styles.leafAccent}>
            <Feather name="feather" size={20} color={theme.colors.primary} />
          </View>
        </View>

        <View style={styles.copy}>
          <View style={styles.offlinePill}>
            <Feather name="wifi-off" size={14} color={theme.colors.primary} />
            <Text style={styles.offlineText}>Recipes, ready offline</Text>
          </View>
          <Text style={styles.title}>
            A little more joy{'\n'}in every meal.
          </Text>
          <Text style={styles.description}>
            Find recipes worth sharing, save your favourites, and make something
            delicious.
          </Text>
        </View>

        <View style={styles.actions}>
          <CustomButton
            title="Get started"
            iconName="arrow-right"
            onPress={onLogin}
          />
          <TouchableOpacity
            accessibilityRole="button"
            hitSlop={8}
            onPress={onRegister}
            style={styles.registerLink}
          >
            <Text style={styles.registerText}>
              New to Cravio?{' '}
              <Text style={styles.registerTextStrong}>Create an account</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    alignItems: 'center',
  },
  body: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    width: '100%',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
  },
  illustration: {
    width: 256,
    height: 256,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  halo: {
    position: 'absolute',
    width: 246,
    height: 246,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.softBackground,
  },
  plateOuter: {
    width: 204,
    height: 204,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.card,
  },
  plateInner: {
    width: 168,
    height: 168,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saladBowl: {
    width: 124,
    height: 124,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.softSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodEmoji: {
    fontSize: 64,
  },
  floatBadge: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.card,
  },
  topBadge: {
    top: 24,
    right: 24,
  },
  sideBadge: {
    left: 12,
    bottom: 40,
  },
  leafAccent: {
    position: 'absolute',
    right: 18,
    bottom: 30,
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.softSurface,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-30deg' }],
  },
  copy: {
    width: '100%',
    alignItems: 'center',
  },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.softBackground,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  offlineText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.semibold,
    marginLeft: theme.spacing.xs,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xl,
    lineHeight: theme.typography.lineHeight.heading,
    fontWeight: theme.typography.fontWeight.bold,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  description: {
    maxWidth: 340,
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.body,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  actions: {
    width: '100%',
    marginTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xs,
  },
  registerLink: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.xs,
  },
  registerText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    textAlign: 'center',
  },
  registerTextStrong: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
});
