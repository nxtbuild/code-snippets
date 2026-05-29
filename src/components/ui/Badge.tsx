import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { LanguageColors } from '../../constants/theme';

interface BadgeProps {
  label: string;
  color?: string;
  onRemove?: () => void;
  small?: boolean;
}

export function Badge({ label, color, onRemove, small = false }: BadgeProps) {
  const { colors } = useTheme();
  const bg = color ? color + '22' : colors.accentDim;
  const text = color || colors.accentLight;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: bg,
        borderRadius: 100,
        paddingHorizontal: small ? 8 : 10,
        paddingVertical: small ? 2 : 4,
        gap: 4,
        borderWidth: 1,
        borderColor: text + '44',
      }}
    >
      <Text style={{ color: text, fontSize: small ? 11 : 12, fontWeight: '600' }}>{label}</Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ color: text, fontSize: 12, fontWeight: '700' }}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function LanguageBadge({ language, small }: { language: string; small?: boolean }) {
  const color = LanguageColors[language] || '#6b7280';
  return <Badge label={language} color={color} small={small} />;
}
