import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { createSnippet } from '../../services/database';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { LanguagePicker } from '../../components/snippet/LanguagePicker';
import { Badge } from '../../components/ui/Badge';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function CreateSnippetScreen() {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!code.trim()) e.code = 'Code is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().replace(/^#/, '');
    if (!tag || tags.includes(tag)) { setTagInput(''); return; }
    setTags(prev => [...prev, tag]);
    setTagInput('');
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await createSnippet({ title: title.trim(), code: code.trim(), language, tags });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to save snippet');
    } finally {
      setSaving(false);
    }
  };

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
        {/* Title */}
        <Input
          label="Title"
          value={title}
          onChangeText={text => { setTitle(text); setErrors(e => ({ ...e, title: '' })); }}
          placeholder="e.g. Debounce hook"
          error={errors.title}
          leftIcon={<Ionicons name="bookmark-outline" size={18} color={colors.textTertiary} />}
        />

        {/* Language */}
        <View>
          <LanguagePicker
            value={language}
            onChange={setLanguage}
            label="Language"
          />
        </View>

        {/* Tags */}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500' }}>
            Tags
          </Text>
          {tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {tags.map(tag => (
                <Badge
                  key={tag}
                  label={`#${tag}`}
                  onRemove={() => setTags(prev => prev.filter(t => t !== tag))}
                />
              ))}
            </View>
          )}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.surfaceElevated,
            borderRadius: BorderRadius.md,
            borderWidth: 1.5,
            borderColor: colors.border,
            paddingHorizontal: Spacing.md,
            gap: Spacing.sm,
          }}>
            <Ionicons name="pricetag-outline" size={16} color={colors.textTertiary} />
            <TextInput
              value={tagInput}
              onChangeText={setTagInput}
              onSubmitEditing={handleAddTag}
              placeholder="Add tag and press enter"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="done"
              style={{ flex: 1, color: colors.text, fontSize: FontSize.md, paddingVertical: 12 }}
            />
            {tagInput.trim().length > 0 && (
              <TouchableOpacity onPress={handleAddTag}>
                <View style={{
                  backgroundColor: colors.accentDim,
                  borderRadius: 6,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}>
                  <Text style={{ color: colors.accentLight, fontSize: 13, fontWeight: '700' }}>Add</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Code Editor */}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500' }}>
            Code
          </Text>
          <View style={{
            backgroundColor: colors.surfaceElevated,
            borderRadius: BorderRadius.md,
            borderWidth: 1.5,
            borderColor: errors.code ? colors.red : colors.border,
            overflow: 'hidden',
          }}>
            {/* Code editor header */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.sm,
              backgroundColor: colors.surfaceHighlight,
              borderBottomWidth: 1,
              borderColor: colors.border,
              gap: 6,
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
              onChangeText={text => { setCode(text); setErrors(e => ({ ...e, code: '' })); }}
              placeholder={`// Write your ${language} code here...`}
              placeholderTextColor={colors.textTertiary}
              multiline
              scrollEnabled={false}
              style={{
                color: colors.text,
                fontSize: 13,
                fontFamily: 'monospace',
                lineHeight: 20,
                padding: Spacing.md,
                minHeight: 200,
                textAlignVertical: 'top',
              }}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
            />
          </View>
          {errors.code && (
            <Text style={{ color: colors.red, fontSize: FontSize.xs }}>{errors.code}</Text>
          )}
          {code && (
            <Text style={{ color: colors.textTertiary, fontSize: 11, textAlign: 'right' }}>
              {code.split('\n').length} lines · {code.length} chars
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.md,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        gap: Spacing.sm,
      }}>
        <Button
          label="Cancel"
          variant="secondary"
          onPress={() => router.back()}
          style={{ flex: 1 }}
        />
        <Button
          label="Save Snippet"
          onPress={handleSave}
          loading={saving}
          style={{ flex: 2 }}
          icon={<Ionicons name="save-outline" size={18} color="#fff" />}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
