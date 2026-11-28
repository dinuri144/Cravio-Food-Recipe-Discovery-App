import React, { useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { theme } from '../theme/theme';
import { CustomInput } from './CustomInput';

interface PasswordInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  label,
  error,
  containerStyle,
  ...inputProps
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <CustomInput
      {...inputProps}
      label={label}
      error={error}
      iconName="lock"
      secureTextEntry={!isVisible}
      containerStyle={containerStyle}
      rightAccessory={
        <TouchableOpacity
          accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setIsVisible(visible => !visible)}
          style={styles.visibilityButton}
        >
          <Feather
            name={isVisible ? 'eye-off' : 'eye'}
            size={18}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
      }
    />
  );
};

const styles = StyleSheet.create({
  visibilityButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -theme.spacing.sm,
  },
});
