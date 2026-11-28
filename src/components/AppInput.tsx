import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TextInputProps,
    TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { ThemeColors, borderRadius, spacing } from '../theme';

interface AppInputProps extends TextInputProps {
    label: string;
    colors: ThemeColors;
    error?: string;
    iconName?: string;
    isPassword?: boolean;
}

export const AppInput: React.FC<AppInputProps> = ({
    label,
    colors,
    error,
    iconName,
    isPassword = false,
    ...rest
}) => {
    const [secure, setSecure] = useState(isPassword);

    return (
        <View style={styles.container}>
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
            <View
                style={[
                    styles.inputWrapper,
                    {
                        backgroundColor: colors.card,
                        borderColor: error ? colors.error : colors.border,
                    },
                ]}>
                {iconName && (
                    <Icon
                        name={iconName}
                        size={18}
                        color={colors.textSecondary}
                        style={styles.leftIcon}
                    />
                )}
                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholderTextColor={colors.textSecondary}
                    secureTextEntry={secure}
                    autoCapitalize="none"
                    {...rest}
                />
                {isPassword && (
                    <TouchableOpacity onPress={() => setSecure(!secure)}>
                        <Icon
                            name={secure ? 'eye-off' : 'eye'}
                            size={18}
                            color={colors.textSecondary}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {error ? (
                <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.md,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        borderRadius: borderRadius.md,
        borderWidth: 1.2,
        paddingHorizontal: spacing.md,
    },
    leftIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
    },
    errorText: {
        fontSize: 12,
        marginTop: 4,
    },
});