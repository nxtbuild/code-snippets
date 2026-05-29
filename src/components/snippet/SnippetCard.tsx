import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Snippet } from '../../types';
import { LanguageBadge, Badge } from '../ui/Badge';
import { BorderRadius, FontSize, Spacing } from '../../constants/theme';

interface SnippetCardProps {
  snippet: Snippet;
  onPress: () => void;
  onFavorite: () => void;
  compact?: boolean;
}

export function SnippetCard({ snippet, onPress, onFavorite, compact = false }: SnippetCardProps) {
  const { colors } = useTheme();

  const previewCode = snippet.code.split('\n').slice(0, compact ? 2 : 3).join('\n');
  const lineCount = snippet.code.split('\n').length;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
               boxShadow: '0 1px 3px rgba(0,0,0,0.1)' ,

        padding: compact ? Spacing.md : Spacing.md,
        gap: Spacing.sm,
      }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            numberOfLines={1}
            style={{ color: colors.text, fontSize: FontSize.md, fontWeight: '700' }}
          >
            {snippet.title}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <LanguageBadge language={snippet.language} small />
            <Text style={{ color: colors.textTertiary, fontSize: FontSize.xs }}>
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={onFavorite}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ paddingTop: 2 }}
        >
          <Ionicons
            name={snippet.isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={snippet.isFavorite ? colors.red : colors.textTertiary}
          />
        </TouchableOpacity>
      </View>

      {/* Code Preview */}
      <View
        style={{
          backgroundColor: colors.surfaceElevated,
          borderRadius: BorderRadius.sm,
          padding: Spacing.sm + 2,
          borderLeftWidth: 3,
          borderLeftColor: colors.accent,
        }}
      >
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: 12,
            fontFamily: 'monospace',
            lineHeight: 18,
          }}
          numberOfLines={compact ? 2 : 3}
        >
          {previewCode}
        </Text>
      </View>

      {/* Tags */}
      {snippet.tags.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {snippet.tags.slice(0, 3).map(tag => (
            <Badge key={tag} label={`#${tag}`} small />
          ))}
          {snippet.tags.length > 3 && (
            <Badge label={`+${snippet.tags.length - 3}`} small />
          )}
        </View>
      )}

      {/* Footer */}
      <Text style={{ color: colors.textMuted, fontSize: 11 }}>
        {new Date(snippet.updatedAt).toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric'
        })}
      </Text>
    </TouchableOpacity>
  );
}
