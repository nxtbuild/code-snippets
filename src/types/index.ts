import { Directory } from "expo-file-system";

export interface Snippet {
  id: number;
  title: string;
  code: string;
  language: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  attachments?: string[];
}

export interface SnippetCreate {
  title: string;
  code: string;
  language: string;
  tags: string[];
}

export interface SnippetUpdate extends Partial<SnippetCreate> {
  isFavorite?: boolean;
}

export interface FileItem {
  name: string;
  uri: string;
  size: number;
  isDirectory: boolean;
  modificationTime: number;
  extension?: string;
  
}

export interface AIExplanation {
  explanation: string;
  summary: string;
  improvements: string[];
}

export type ExportFormat = 'txt' | 'js' | 'json';

export type Theme = 'dark' | 'light';

export interface AppSettings {
  theme: Theme;
  fontSize: number;
  defaultLanguage: string;
}

export const LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C++',
  'C#',
  'Go',
  'Rust',
  'Swift',
  'Kotlin',
  'Ruby',
  'PHP',
  'HTML',
  'CSS',
  'SQL',
  'Shell',
  'JSON',
  'YAML',
  'Markdown',
  'Other',
] as const;

export type Language = typeof LANGUAGES[number];
