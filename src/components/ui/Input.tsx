import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { BorderRadius, FontSize, Spacing } from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  mono?: boolean;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  mono = false,
  style,
  ...props
}: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      {label && (
        <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500' }}>
          {label}
        </Text>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surfaceElevated,
          borderRadius: BorderRadius.md,
          borderWidth: 1.5,
          borderColor: error ? colors.red : focused ? colors.accent : colors.border,
          paddingHorizontal: Spacing.md,
          gap: Spacing.sm,
        }}
      >
        {leftIcon}
        <TextInput
          style={[
            {
              flex: 1,
              color: colors.text,
              fontSize: FontSize.md,
              fontFamily: mono ? 'monospace' : undefined,
              paddingVertical: Spacing.md - 2,
            },
            style,
          ]}
          placeholderTextColor={colors.textTertiary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {rightIcon}
      </View>
      {error && (
        <Text style={{ color: colors.red, fontSize: FontSize.xs }}>{error}</Text>
      )}
      {hint && !error && (
        <Text style={{ color: colors.textTertiary, fontSize: FontSize.xs }}>{hint}</Text>
      )}
    </View>
  );
}
