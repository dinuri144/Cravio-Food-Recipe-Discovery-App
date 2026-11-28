import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
} from 'react-native';
import { ThemeColors, borderRadius, spacing } from '../theme';

interface AppButtonProps {
    title: string;
    onPress: () => void;
    colors: ThemeColors;
    loading?: boolean;
    disabled?: boolean;
    variant?: 'primary' | 'outline';
    style?: ViewStyle;
}

export const AppButton: React.FC<AppButtonProps> = ({
    title,
    onPress,
    colors,
    loading = false,
    disabled = false,
    variant = 'primary',
    style,
}) => {
    const isOutline = variant === 'outline';

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            disabled={disabled || loading}
            style={[
                styles.button,
                {
                    backgroundColor: isOutline ? 'transparent' : colors.primary,
                    borderColor: colors.primary,
                    borderWidth: isOutline ? 1.5 : 0,
                    opacity: disabled ? 0.6 : 1,
                },
                style,
            ]}>
            {loading ? (
                <ActivityIndicator color={isOutline ? colors.primary : colors.white} />
            ) : (
                <Text
                    style={[
                        styles.text,
                        { color: isOutline ? colors.primary : colors.white },
                    ]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        height: 52,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
    },
    text: {
        fontSize: 16,
        fontWeight: '700',
    },
});