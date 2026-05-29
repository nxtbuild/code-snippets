import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { LANGUAGES, Language } from '../../types';
import { LanguageColors } from '../../constants/theme';
import { BorderRadius, FontSize, Spacing } from '../../constants/theme';

interface LanguagePickerProps {
  value: string;
  onChange: (lang: string) => void;
  label?: string;
}

export function LanguagePicker({ value, onChange, label }: LanguagePickerProps) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = LANGUAGES.filter(l =>
    l.toLowerCase().includes(search.toLowerCase())
  );

  const color = LanguageColors[value] || colors.accentLight;

  return (
    <>
      {label && (
        <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500', marginBottom: 6 }}>
          {label}
        </Text>
      )}
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: colors.surfaceElevated,
          borderRadius: BorderRadius.md,
          borderWidth: 1.5,
          borderColor: colors.border,
          paddingHorizontal: Spacing.md,
          paddingVertical: Spacing.md - 2,
        }}
        activeOpacity={0.8}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
          <Text style={{ color: colors.text, fontSize: FontSize.md }}>{value}</Text>
        </View>
        <Ionicons name="chevron-down" size={16} color={colors.textTertiary} />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={() => setVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{
              backgroundColor: colors.surface,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              maxHeight: '70%',
              borderTopWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View style={{ padding: Spacing.md, borderBottomWidth: 1, borderColor: colors.borderLight }}>
              <Text style={{ color: colors.text, fontSize: FontSize.lg, fontWeight: '700', marginBottom: 12 }}>
                Select Language
              </Text>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.surfaceElevated,
                borderRadius: BorderRadius.md,
                borderWidth: 1,
                borderColor: colors.border,
                paddingHorizontal: 12,
                gap: 8,
              }}>
                <Ionicons name="search" size={16} color={colors.textTertiary} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search languages..."
                  placeholderTextColor={colors.textTertiary}
                  style={{ flex: 1, color: colors.text, paddingVertical: 10, fontSize: 15 }}
                />
              </View>
            </View>
            <FlatList
              data={filtered}
              keyExtractor={item => item}
              contentContainerStyle={{ padding: Spacing.sm }}
              renderItem={({ item }) => {
                const lc = LanguageColors[item] || '#6b7280';
                const isSelected = item === value;
                return (
                  <TouchableOpacity
                    onPress={() => { onChange(item); setVisible(false); setSearch(''); }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 14,
                      borderRadius: BorderRadius.md,
                      backgroundColor: isSelected ? colors.accentDim : 'transparent',
                      marginBottom: 2,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: lc }} />
                      <Text style={{ color: isSelected ? colors.accentLight : colors.text, fontSize: 15, fontWeight: isSelected ? '600' : '400' }}>
                        {item}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark" size={18} color={colors.accentLight} />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
