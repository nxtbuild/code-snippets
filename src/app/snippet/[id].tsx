import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useSnippet } from '../../hooks/useSnippets';
import { toggleFavorite, deleteSnippet } from '../../services/database';
import { exportSnippet, shareFile } from '../../services/fileSystem';

import { LanguageBadge, Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ExportFormat, AIExplanation } from '../../types';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function SnippetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const snippetId = parseInt(id, 10);
  const { colors } = useTheme();
  const { snippet, refresh } = useSnippet(snippetId);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIExplanation | null>(null);
  const [showExportSheet, setShowExportSheet] = useState(false);
  const [exporting, setExporting] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  if (!snippet) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const handleToggleFavorite = async () => {
    await toggleFavorite(snippetId);
    refresh();
  };

  const handleDelete = () => {
    Alert.alert('Delete Snippet', `Delete "${snippet.title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSnippet(snippetId);
          router.back();
        },
      },
    ]);
  };

  const handleShare = async () => {
    await Share.share({
      message: `${snippet.title}\n\n${snippet.code}`,
      title: snippet.title,
    });
  };

  const handleExport = async (format: ExportFormat) => {
    setExporting(true);
    setShowExportSheet(false);
    try {
      const path = await exportSnippet(snippet, format);
      Alert.alert(
        'Exported!',
        `Saved as .${format} file`,
        [
          { text: 'Close', style: 'cancel' },
          { text: 'Share', onPress: () => shareFile(path) },
        ]
      );
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setExporting(false);
    }
  };



  const lineCount = snippet.code.split('\n').length;

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.md, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{
          backgroundColor: colors.surface,
          borderRadius: BorderRadius.lg,
          padding: Spacing.md,
          borderWidth: 1,
          borderColor: colors.border,
          gap: Spacing.sm,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <Text style={{
              flex: 1,
              color: colors.text,
              fontSize: FontSize.xxl,
              fontWeight: '800',
              lineHeight: 30,
            }}>
              {snippet.title}
            </Text>
            <TouchableOpacity onPress={handleToggleFavorite} style={{ paddingTop: 4 }}>
              <Ionicons
                name={snippet.isFavorite ? 'heart' : 'heart-outline'}
                size={24}
                color={snippet.isFavorite ? colors.red : colors.textTertiary}
              />
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <LanguageBadge language={snippet.language} />
            <Text style={{ color: colors.textTertiary, fontSize: FontSize.sm }}>
              {lineCount} lines
            </Text>
            <Text style={{ color: colors.textTertiary, fontSize: FontSize.sm }}>·</Text>
            <Text style={{ color: colors.textTertiary, fontSize: FontSize.sm }}>
              {new Date(snippet.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>

          {snippet.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {snippet.tags.map(tag => <Badge key={tag} label={`#${tag}`} />)}
            </View>
          )}
        </View>

        {/* Action Bar */}
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <TouchableOpacity
            onPress={() => router.push(`/snippet/edit/${snippetId}`)}
            style={{
              flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
              gap: 6, padding: 12, borderRadius: BorderRadius.md,
              backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
            }}
          >
            <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
            <Text style={{ color: colors.textSecondary, fontWeight: '600', fontSize: 14 }}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleShare}
            style={{
              flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
              gap: 6, padding: 12, borderRadius: BorderRadius.md,
              backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
            }}
          >
            <Ionicons name="share-outline" size={18} color={colors.textSecondary} />
            <Text style={{ color: colors.textSecondary, fontWeight: '600', fontSize: 14 }}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowExportSheet(true)}
            disabled={exporting}
            style={{
              flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
              gap: 6, padding: 12, borderRadius: BorderRadius.md,
              backgroundColor: colors.accentDim, borderWidth: 1, borderColor: colors.accentLight + '44',
            }}
          >
            {exporting
              ? <ActivityIndicator size="small" color={colors.accentLight} />
              : <Ionicons name="download-outline" size={18} color={colors.accentLight} />
            }
            <Text style={{ color: colors.accentLight, fontWeight: '600', fontSize: 14 }}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Code Block */}
        <View style={{
          backgroundColor: colors.surface,
          borderRadius: BorderRadius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
        }}>
         
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: Spacing.md,
            paddingVertical: 10,
            backgroundColor: colors.surfaceHighlight,
            borderBottomWidth: 1,
            borderColor: colors.border,
          }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {['#ef4444', '#f59e0b', '#10b981'].map((c, i) => (
                <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />
              ))}
            </View>
            <Text style={{ color: colors.textTertiary, fontSize: 12, fontFamily: 'monospace' }}>
              {snippet.language.toLowerCase()}
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={true}>
            <View style={{ flexDirection: 'row', padding: Spacing.md }}>
              {/* Line numbers */}
              <View style={{ marginRight: 16, alignItems: 'flex-end' }}>
                {snippet.code.split('\n').map((_, i) => (
                  <Text key={i} style={{
                    color: colors.textMuted, fontSize: 12,
                    fontFamily: 'monospace', lineHeight: 20,
                  }}>
                    {i + 1}
                  </Text>
                ))}
              </View>
              {/* Code */}
              <Text selectable style={{
                color: colors.text,
                fontSize: 13,
                fontFamily: 'monospace',
                lineHeight: 20,
              }}>
                {snippet.code}
              </Text>
            </View>
          </ScrollView>
        </View>

       
        {/* Delete */}
        <TouchableOpacity
          onPress={handleDelete}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: Spacing.md,
            borderRadius: BorderRadius.md,
            borderWidth: 1,
            borderColor: colors.red + '44',
            backgroundColor: colors.redDim,
          }}
        >
          <Ionicons name="trash-outline" size={18} color={colors.red} />
          <Text style={{ color: colors.red, fontWeight: '600', fontSize: FontSize.md }}>
            Delete Snippet
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Export Sheet */}
      <Modal visible={showExportSheet} transparent animationType="slide">
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={() => setShowExportSheet(false)}
        >
          <TouchableOpacity activeOpacity={1} style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: Spacing.lg,
            gap: Spacing.sm,
            borderTopWidth: 1,
            borderColor: colors.border,
          }}>
            <Text style={{ color: colors.text, fontSize: FontSize.lg, fontWeight: '800', marginBottom: 4 }}>
              Export As
            </Text>
            {(['txt', 'js', 'json'] as ExportFormat[]).map(fmt => (
              <TouchableOpacity
                key={fmt}
                onPress={() => handleExport(fmt)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: Spacing.md,
                  padding: Spacing.md,
                  borderRadius: BorderRadius.md,
                  backgroundColor: colors.surfaceElevated,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 24 }}>
                  {fmt === 'txt' ? '📄' : fmt === 'js' ? '🟨' : '📋'}
                </Text>
                <View>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: FontSize.md }}>
                    .{fmt.toUpperCase()} File
                  </Text>
                  <Text style={{ color: colors.textTertiary, fontSize: FontSize.xs }}>
                    {fmt === 'txt' ? 'Plain text format' : fmt === 'js' ? 'JavaScript file with comments' : 'Structured JSON data'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => setShowExportSheet(false)}
              style={{ padding: 14, alignItems: 'center', marginTop: 4 }}
            >
              <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
