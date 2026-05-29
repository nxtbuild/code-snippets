import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

import { Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function SettingRow({
  icon,
  iconBg,
  label,
  subtitle,
  right,
  onPress,
  danger,
}: {
  icon: string;
  iconBg: string;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}) {
  
  const { colors } = useTheme();

 

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
      }}
    >
      <View style={{
        width: 36, height: 36, borderRadius: 10,
        backgroundColor: iconBg, alignItems: 'center', justifyContent: 'center'
      }}>
        <Ionicons name={icon as any} size={18} color="#fff" />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={{ color: danger ? colors.red : colors.text, fontSize: FontSize.md, fontWeight: '500' }}>
          {label}
        </Text>
        {subtitle && (
          <Text style={{ color: colors.textTertiary, fontSize: FontSize.xs }}>{subtitle}</Text>
        )}
      </View>
      {right || (onPress && (
        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
      ))}
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Text style={{
      color: colors.textTertiary,
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
      paddingHorizontal: Spacing.md,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing.xs,
    }}>
      {title}
    </Text>
  );
}

export default function SettingsScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  
 const insets = useSafeAreaInsets();
  


  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      showsVerticalScrollIndicator={false}
    >
      {/* App info */}
      <View style={{
        alignItems: 'center',
        padding: Spacing.xl,
        gap: Spacing.sm,
      }}>
        <View style={{
          width: 72, height: 72, borderRadius: 100,
          backgroundColor: colors.accent,
          alignItems: 'center', justifyContent: 'center',
          marginBottom: 4,
        }}>
          <Ionicons name="code" size={36} color="#fff" />
        </View>
        <Text style={{ color: colors.text, fontSize: FontSize.xxxl, fontWeight: '800' }}>Code Snippets</Text>
       
      </View>

      {/* Appearance */}
      <View style={{
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        marginHorizontal: Spacing.md,
        borderWidth: 0,
        borderColor: colors.border,
        boxShadow: theme === 'light' ? '0 1px 3px rgba(0,0,0,0.1)' : '0 1px 3px rgba(255,255,255,0.05)',
        overflow: 'hidden',
      }}>
        <SectionHeader title="Appearance" />
        <SettingRow
          icon="moon"
          iconBg="#727271"
          label="Dark Mode"
          subtitle={`Currently ${theme}`}
          right={
            <Switch
              value={theme === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#fff"
            />
          }
        />
      </View>

    
      <View style={{
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        marginHorizontal: Spacing.md,
        marginTop: Spacing.md,
        borderWidth: 0,
        boxShadow: theme === 'light' ? '0 1px 3px rgba(0,0,0,0.1)' : '0 1px 3px rgba(255,255,255,0.05)',
        borderColor: colors.border,
        overflow: 'hidden',
        paddingBottom: Spacing.sm,
      }}>
        <SectionHeader title="Storage" />
        <SettingRow
          icon="server-outline"
          iconBg="#8b5cf6"
          label="SQLite Database"
          subtitle="Snippet storage — offline, local"
        />
        <SettingRow
          icon="folder-outline"
          iconBg="#10b981"
          label="Expo FileSystem"
          subtitle="Files, exports, attachments"
        />
        <SettingRow
          icon="settings-outline"
          iconBg="#f59e0b"
          label="AsyncStorage"
          subtitle="Preferences and theme"
        />
        <SettingRow
          icon="lock-closed-outline"
          iconBg="#ef4444"
          label="SecureStore"
          subtitle="Encrypted API keys"
        />
      </View>

      <View style={{
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        marginHorizontal: Spacing.md,
        marginTop: Spacing.md,
        borderWidth: 0,
        
        borderColor: colors.border,
        overflow: 'hidden',
        paddingBottom: Spacing.sm,
      }}>
        <SectionHeader title="About" />
        <SettingRow
          icon="information-circle-outline"
          iconBg="#3b82f6"
          label="Version"
          subtitle="1.0.0"
        />
        <SettingRow
          icon="shield-checkmark-outline"
          iconBg="#10b981"
          label="Offline-First"
          subtitle="All core features work without internet"
        />
      </View>
    </ScrollView>
  );
}
