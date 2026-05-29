import * as SQLite from 'expo-sqlite';
import { Snippet, SnippetCreate, SnippetUpdate } from '../types';

let db: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  if (!initPromise) {
    initPromise = (async () => {
      const database = await SQLite.openDatabaseAsync('codesnippets.db');

      await database.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS snippets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          code TEXT NOT NULL,
          language TEXT NOT NULL DEFAULT 'JavaScript',
          tags TEXT NOT NULL DEFAULT '[]',
          is_favorite INTEGER NOT NULL DEFAULT 0,
          attachments TEXT NOT NULL DEFAULT '[]',
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_snippets_language ON snippets(language);
        CREATE INDEX IF NOT EXISTS idx_snippets_favorite ON snippets(is_favorite);
      `);

      db = database;
      return database;
    })();
  }

  return initPromise;
}
function rowToSnippet(row: any): Snippet {
  return {
    id: row.id,
    title: row.title,
    code: row.code,
    language: row.language,
    tags: JSON.parse(row.tags || '[]'),
    isFavorite: row.is_favorite === 1,
    attachments: JSON.parse(row.attachments || '[]'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllSnippets(): Promise<Snippet[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<any>(
    'SELECT * FROM snippets ORDER BY updated_at DESC'
  );
  return rows.map(rowToSnippet);
}

export async function getSnippetById(id: number): Promise<Snippet | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<any>(
    'SELECT * FROM snippets WHERE id = ?',
    [id]
  );
  return row ? rowToSnippet(row) : null;
}

export async function getFavoriteSnippets(): Promise<Snippet[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<any>(
    'SELECT * FROM snippets WHERE is_favorite = 1 ORDER BY updated_at DESC'
  );
  return rows.map(rowToSnippet);
}

export async function searchSnippets(query: string): Promise<Snippet[]> {
  const database = await getDatabase();
  if (!query.trim()) return getAllSnippets();
  
  try {
    const rows = await database.getAllAsync<any>(
      `SELECT snippets.* FROM snippets
       INNER JOIN snippets_fts ON snippets.id = snippets_fts.rowid
       WHERE snippets_fts MATCH ?
       ORDER BY rank`,
      [`${query}*`]
    );
    return rows.map(rowToSnippet);
  } catch {
    // Fallback to LIKE search
    const rows = await database.getAllAsync<any>(
      `SELECT * FROM snippets WHERE 
       title LIKE ? OR code LIKE ? OR tags LIKE ?
       ORDER BY updated_at DESC`,
      [`%${query}%`, `%${query}%`, `%${query}%`]
    );
    return rows.map(rowToSnippet);
  }
}

export async function createSnippet(data: SnippetCreate): Promise<Snippet> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO snippets (title, code, language, tags)
     VALUES (?, ?, ?, ?)`,
    [data.title, data.code, data.language, JSON.stringify(data.tags)]
  );
  const snippet = await getSnippetById(result.lastInsertRowId);
  if (!snippet) throw new Error('Failed to create snippet');
  return snippet;
}

export async function updateSnippet(id: number, data: SnippetUpdate): Promise<Snippet> {
  const database = await getDatabase();
  const existing = await getSnippetById(id);
  if (!existing) throw new Error('Snippet not found');

  const updates = {
    title: data.title ?? existing.title,
    code: data.code ?? existing.code,
    language: data.language ?? existing.language,
    tags: JSON.stringify(data.tags ?? existing.tags),
    is_favorite: data.isFavorite !== undefined ? (data.isFavorite ? 1 : 0) : (existing.isFavorite ? 1 : 0),
  };

  await database.runAsync(
    `UPDATE snippets SET 
     title = ?, code = ?, language = ?, tags = ?, is_favorite = ?,
     updated_at = datetime('now')
     WHERE id = ?`,
    [updates.title, updates.code, updates.language, updates.tags, updates.is_favorite, id]
  );

  const updated = await getSnippetById(id);
  if (!updated) throw new Error('Failed to update snippet');
  return updated;
}

export async function toggleFavorite(id: number): Promise<Snippet> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE snippets SET is_favorite = NOT is_favorite, updated_at = datetime('now') WHERE id = ?`,
    [id]
  );
  const snippet = await getSnippetById(id);
  if (!snippet) throw new Error('Snippet not found');
  return snippet;
}

export async function deleteSnippet(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM snippets WHERE id = ?', [id]);
}

export async function addAttachment(id: number, uri: string): Promise<Snippet> {
  const database = await getDatabase();
  const snippet = await getSnippetById(id);
  if (!snippet) throw new Error('Snippet not found');
  const attachments = [...(snippet.attachments || []), uri];
  await database.runAsync(
    `UPDATE snippets SET attachments = ?, updated_at = datetime('now') WHERE id = ?`,
    [JSON.stringify(attachments), id]
  );
  return (await getSnippetById(id))!;
}

export async function getSnippetsByLanguage(language: string): Promise<Snippet[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<any>(
    'SELECT * FROM snippets WHERE language = ? ORDER BY updated_at DESC',
    [language]
  );
  return rows.map(rowToSnippet);
}

export async function getSnippetStats(): Promise<{ total: number; favorites: number; languages: number }> {
  const database = await getDatabase();
  const total = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM snippets');
  const favorites = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM snippets WHERE is_favorite = 1');
  const languages = await database.getFirstAsync<{ count: number }>('SELECT COUNT(DISTINCT language) as count FROM snippets');
  return {
    total: total?.count ?? 0,
    favorites: favorites?.count ?? 0,
    languages: languages?.count ?? 0,
  };
}
