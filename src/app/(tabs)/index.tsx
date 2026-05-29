import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useSnippets } from '../../hooks/useSnippets';
import { SnippetCard } from '../../components/snippet/SnippetCard';
import { Snippet } from '../../types';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { getSnippetStats } from '../../services/database';


const Header = React.memo(({
  searchQuery,
  setSearchQuery,
  stats,
  searching,
  colors,
  snippets,
  displayedSnippets,
}: any) => {
  return (
    <View style={{ gap: Spacing.md, paddingBottom: Spacing.sm }}>

      {/* Stats */}
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        {[
          { label: 'Snippets', value: stats.total, icon: 'code-slash', color: colors.accentLight },
          { label: 'Favorites', value: stats.favorites, icon: 'heart', color: colors.red },
          { label: 'Languages', value: stats.languages, icon: 'layers', color: colors.green },
        ].map((stat: any) => (
          <View
            key={stat.label}
            style={{
              flex: 1,
              backgroundColor: colors.surface,
              borderRadius: BorderRadius.md,
              padding: Spacing.sm + 4,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Ionicons name={stat.icon as any} size={18} color={stat.color} />
            <Text style={{ color: colors.text, fontSize: FontSize.lg, fontWeight: '800' }}>
              {stat.value}
            </Text>
            <Text style={{ color: colors.textTertiary, fontSize: 11 }}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Search */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surface,
          borderRadius: BorderRadius.md,
          borderWidth: 1.5,
          borderColor: colors.border,
          paddingHorizontal: Spacing.md,
          gap: Spacing.sm,
        }}
      >
        <Ionicons name="search" size={18} color={colors.textTertiary} />

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search snippets, code, tags..."
          placeholderTextColor={colors.textTertiary}
          style={{
            flex: 1,
            color: colors.text,
            fontSize: FontSize.md,
            paddingVertical: 12,
          }}
        />

        {searching && (
          <ActivityIndicator size="small" color={colors.accent} />
        )}

        {searchQuery.length > 0 && !searching && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Title */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: '700' }}>
          {searchQuery ? `Results (${displayedSnippets.length})` : 'All Code Snippets'}
        </Text>

        {!searchQuery && (
          <Text style={{ color: colors.textTertiary, fontSize: FontSize.sm }}>
            {snippets.length} total
          </Text>
        )}
      </View>
    </View>
  );
});

/* ---------------- MAIN SCREEN ---------------- */
export default function HomeScreen() {
  const { colors } = useTheme();
  const { snippets, loading, reload, toggleFavorite, search } = useSnippets();

  const [searchQuery, setSearchQuery] = useState('');
  const [displayedSnippets, setDisplayedSnippets] = useState<Snippet[]>([]);
  const [searching, setSearching] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    favorites: 0,
    languages: 0,
  });

  /* Reload when screen focuses */
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  /* Stats load (only on focus) */
  useFocusEffect(
    useCallback(() => {
      getSnippetStats()
        .then(setStats)
        .catch(console.error);
    }, [])
  );

  /* Sync snippets */
  useEffect(() => {
    setDisplayedSnippets(snippets);
  }, [snippets]);

  /* SEARCH (stable + debounced) */
  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setDisplayedSnippets(snippets);
        return;
      }

      setSearching(true);

      try {
        const results = await search(searchQuery);
        setDisplayedSnippets(results);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchQuery, snippets]);

  const renderItem = useCallback(
    ({ item }: any) => (
      <SnippetCard
        snippet={item}
        onPress={() => router.push(`/snippet/${item.id}`)}
        onFavorite={() => toggleFavorite(item.id)}
      />
    ),
    [toggleFavorite]
  );

  const keyExtractor = useCallback((item: Snippet) => String(item.id), []);

  const header = useMemo(
    () => (
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        stats={stats}
        searching={searching}
        colors={colors}
        snippets={snippets}
        displayedSnippets={displayedSnippets}
      />
    ),
    [searchQuery, stats, searching, colors, snippets, displayedSnippets]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={displayedSnippets}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        contentContainerStyle={{
          padding: Spacing.md,
          gap: Spacing.sm,
          flexGrow: 1,
          paddingBottom: 100
        }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={reload}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push('/snippet/create')}
        style={{
          position: 'absolute',
          bottom: 24,
          right: 24,
          width: 58,
          height: 58,
          borderRadius: 29,
          backgroundColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
          
        }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}