import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../hooks/useTheme';
import { getSnippetById, updateSnippet } from '../../../services/database';
import { Snippet } from '../../../types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { LanguagePicker } from '../../../components/snippet/LanguagePicker';
import { Badge } from '../../../components/ui/Badge';
import { Spacing, FontSize, BorderRadius } from '../../../constants/theme';

export default function EditSnippetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const snippetId = parseInt(id, 10);
  const { colors } = useTheme();

  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSnippetById(snippetId).then(s => {
      if (s) {
        setSnippet(s);
        setTitle(s.title);
        setCode(s.code);
        setLanguage(s.language);
        setTags(s.tags);
      }
      setLoading(false);
    });
  }, [snippetId]);

  const handleAddTag = () => {
    const tag = tagInput.trim().replace(/^#/, '');
    if (!tag || tags.includes(tag)) { setTagInput(''); return; }
    setTags(prev => [...prev, tag]);
    setTagInput('');
  };

  const handleSave = async () => {
    if (!title.trim() || !code.trim()) {
      Alert.alert('Validation', 'Title and code are required.');
      return;
    }
    setSaving(true);
    try {
      await updateSnippet(snippetId, { title: title.trim(), code: code.trim(), language, tags });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.md, paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Input
          label="Title"
          value={title}
          onChangeText={setTitle}
          placeholder="Snippet title"
          leftIcon={<Ionicons name="bookmark-outline" size={18} color={colors.textTertiary} />}
        />

        <LanguagePicker value={language} onChange={setLanguage} label="Language" />

        {/* Tags */}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500' }}>Tags</Text>
          {tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {tags.map(tag => (
                <Badge key={tag} label={`#${tag}`} onRemove={() => setTags(prev => prev.filter(t => t !== tag))} />
              ))}
            </View>
          )}
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: colors.surfaceElevated,
            borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: colors.border,
            paddingHorizontal: Spacing.md, gap: Spacing.sm,
          }}>
            <Ionicons name="pricetag-outline" size={16} color={colors.textTertiary} />
            <TextInput
              value={tagInput}
              onChangeText={setTagInput}
              onSubmitEditing={handleAddTag}
              placeholder="Add tag"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="done"
              style={{ flex: 1, color: colors.text, fontSize: FontSize.md, paddingVertical: 12 }}
            />
            {tagInput.trim().length > 0 && (
              <TouchableOpacity onPress={handleAddTag}>
                <View style={{ backgroundColor: colors.accentDim, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 }}>
                  <Text style={{ color: colors.accentLight, fontSize: 13, fontWeight: '700' }}>Add</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Code */}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500' }}>Code</Text>
          <View style={{
            backgroundColor: colors.surfaceElevated,
            borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: colors.border, overflow: 'hidden',
          }}>
            <View style={{
              flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.sm, backgroundColor: colors.surfaceHighlight,
              borderBottomWidth: 1, borderColor: colors.border, gap: 6,
            }}>
              {['#ef4444', '#f59e0b', '#10b981'].map((c, i) => (
                <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />
              ))}
              <Text style={{ color: colors.textTertiary, fontSize: 12, marginLeft: 8, fontFamily: 'monospace' }}>
                {language.toLowerCase()}
              </Text>
            </View>
            <TextInput
              value={code}
              onChangeText={setCode}
              multiline
              scrollEnabled={false}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={{
                color: colors.text, fontSize: 13, fontFamily: 'monospace',
                lineHeight: 20, padding: Spacing.md, minHeight: 200, textAlignVertical: 'top',
              }}
            />
          </View>
          {code && (
            <Text style={{ color: colors.textTertiary, fontSize: 11, textAlign: 'right' }}>
              {code.split('\n').length} lines · {code.length} chars
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: Spacing.md, backgroundColor: colors.surface,
        borderTopWidth: 1, borderColor: colors.border,
        flexDirection: 'row', gap: Spacing.sm,
      }}>
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} style={{ flex: 1 }} />
        <Button
          label="Save Changes"
          onPress={handleSave}
          loading={saving}
          style={{ flex: 2 }}
          icon={<Ionicons name="save-outline" size={18} color="#fff" />}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
