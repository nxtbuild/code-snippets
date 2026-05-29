// dev-reset-db.ts (run once)
import * as SQLite from 'expo-sqlite';

export async function resetDB() {
  await SQLite.deleteDatabaseAsync('codesnippets.db');
  console.log('DB deleted');
}