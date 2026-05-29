import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface ButtonProps extends TouchableOpacityProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  style,
  textStyle,
  disabled,
  ...props
}: ButtonProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: size === 'sm' ? 8 : size === 'lg' ? 14 : 10,
    paddingVertical: size === 'sm' ? 8 : size === 'lg' ? 16 : 12,
    paddingHorizontal: size === 'sm' ? 14 : size === 'lg' ? 24 : 18,
    gap: 8,
    opacity: disabled || loading ? 0.5 : 1,
    ...(variant === 'primary' && {
      backgroundColor: colors.accent,
    }),
    ...(variant === 'secondary' && {
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    }),
    ...(variant === 'ghost' && {
      backgroundColor: 'transparent',
    }),
    ...(variant === 'danger' && {
      backgroundColor: colors.redDim,
      borderWidth: 1,
      borderColor: colors.red,
    }),
  };

  const labelStyle: TextStyle = {
    fontWeight: '600',
    fontSize: size === 'sm' ? 13 : size === 'lg' ? 16 : 15,
    color:
      variant === 'primary'
        ? '#fff'
        : variant === 'danger'
        ? colors.red
        : colors.text,
  };

  return (
    <TouchableOpacity
      style={[containerStyle, style]}
      disabled={disabled || loading}
      activeOpacity={0.75}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? '#fff' : colors.accent} />
      ) : (
        icon
      )}
      <Text style={[labelStyle, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}
