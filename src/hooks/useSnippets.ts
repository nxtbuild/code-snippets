import { useState, useEffect, useCallback } from 'react';
import { Snippet, SnippetCreate, SnippetUpdate } from '../types';
import * as DB from '../services/database';

export function useSnippets() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await DB.getAllSnippets();
      setSnippets(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load snippets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = useCallback(async (data: SnippetCreate): Promise<Snippet> => {
    const snippet = await DB.createSnippet(data);
    setSnippets(prev => [snippet, ...prev]);
    return snippet;
  }, []);

  const update = useCallback(async (id: number, data: SnippetUpdate): Promise<Snippet> => {
    const snippet = await DB.updateSnippet(id, data);
    setSnippets(prev => prev.map(s => s.id === id ? snippet : s));
    return snippet;
  }, []);

  const remove = useCallback(async (id: number): Promise<void> => {
    await DB.deleteSnippet(id);
    setSnippets(prev => prev.filter(s => s.id !== id));
  }, []);

  const toggleFavorite = useCallback(async (id: number): Promise<void> => {
    const snippet = await DB.toggleFavorite(id);
    setSnippets(prev => prev.map(s => s.id === id ? snippet : s));
  }, []);

  const search = useCallback(async (query: string): Promise<Snippet[]> => {
    return DB.searchSnippets(query);
  }, []);

  return {
    snippets,
    loading,
    error,
    reload: load,
    create,
    update,
    remove,
    toggleFavorite,
    search,
  };
}

export function useSnippet(id: number) {
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await DB.getSnippetById(id);
    setSnippet(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    const data = await DB.getSnippetById(id);
    setSnippet(data);
  }, [id]);

  return { snippet, loading, refresh, setSnippet };
}
