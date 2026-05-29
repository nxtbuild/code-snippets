import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SnippetCard } from '../../components/snippet/SnippetCard';
import { Snippet } from '../../types';
import { getFavoriteSnippets } from '../../services/database';
import { toggleFavorite } from '../../services/database';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const [favorites, setFavorites] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getFavoriteSnippets();
      setFavorites(data);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 AUTO REFRESH WHEN SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const handleToggleFavorite = async (id: number) => {
    const updated = await toggleFavorite(id);
    if (!updated.isFavorite) {
      setFavorites(prev => prev.filter(s => s.id !== id));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={favorites}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, flexGrow: 1,paddingBottom: 100 }}
        ListHeaderComponent={() => (
          <View style={{ marginBottom: Spacing.sm }}>
            <Text style={{ color: colors.textSecondary, fontSize: FontSize.sm }}>
              {favorites.length} saved snippet{favorites.length !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
        ListEmptyComponent={!loading ? (
          <View style={{ alignItems: 'center', paddingTop: 60, gap: 12 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: '#ef444420',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <Ionicons name="heart" size={36} color={colors.red} />
            </View>
            <Text style={{ color: colors.text, fontSize: FontSize.lg, fontWeight: '700' }}>
              No favorites yet
            </Text>
            <Text style={{ color: colors.textTertiary, textAlign: 'center', lineHeight: 22 }}>
              Tap the heart icon on any snippet to save it here for quick access
            </Text>
          </View>
        ) : null}
        renderItem={({ item }) => (
          <SnippetCard
            snippet={item}
            onPress={() => router.push(`/snippet/${item.id}`)}
            onFavorite={() => handleToggleFavorite(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={load}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
