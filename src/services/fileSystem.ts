import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { FileItem, Snippet, ExportFormat } from '../types';



export const VAULT_DIR = new Directory(Paths.document, 'codesnippets');
export const SNIPPETS_DIR = new Directory(VAULT_DIR, 'snippets');
export const ATTACHMENTS_DIR = new Directory(VAULT_DIR, 'attachments');
export const TEMPLATES_DIR = new Directory(VAULT_DIR, 'templates');
export const EXPORTS_DIR = new Directory(VAULT_DIR, 'exports');



export async function initializeFileSystem(): Promise<void> {
  const dirs = [
    VAULT_DIR,
    SNIPPETS_DIR,
    ATTACHMENTS_DIR,
    TEMPLATES_DIR,
    EXPORTS_DIR,
  ];

  for (const dir of dirs) {
    if (!dir.exists) {
      dir.create({ intermediates: true });
    }
  }

  // React template
  const jsTemplate = new File(TEMPLATES_DIR, 'react-component.js');

  if (!jsTemplate.exists) {
    jsTemplate.write(`
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MyComponent = ({ title }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MyComponent;
`);
  }

  // Python template
  const pyTemplate = new File(TEMPLATES_DIR, 'python-class.py');

  if (!pyTemplate.exists) {
    pyTemplate.write(`
class MyClass:
    """A sample Python class template."""

    def __init__(self, name: str):
        self.name = name
        self._data = {}

    def __repr__(self) -> str:
        return f"MyClass(name={self.name!r})"

    def get(self, key: str, default=None):
        return self._data.get(key, default)

    def set(self, key: str, value) -> None:
        self._data[key] = value
`);
  }
}



export async function listDirectory(
  dir: Directory = VAULT_DIR
): Promise<FileItem[]> {
  if (!dir.exists) return [];

  const items = dir.list();

  const fileItems: FileItem[] = [];

  for (const item of items) {
    const isDirectory = item instanceof Directory;

    fileItems.push({
      name: item.name,
      uri: item.uri,
      size: !isDirectory && item.exists ? item.size ?? 0 : 0,
      isDirectory,
      modificationTime: !isDirectory
        ? item.modificationTime ?? Date.now()
        : Date.now(),
      extension: !isDirectory
        ? item.name.split('.').pop()
        : undefined,
    });
  }

  return fileItems.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) {
      return a.isDirectory ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}


export async function readFile(uri: string): Promise<string> {
  const file = new File(uri);
  return file.text();
}

export async function writeFile(uri: string, content: string): Promise<void> {
  const file = new File(uri);
  file.write(content);
}




export async function deleteFile(uri: string): Promise<void> {
  const file = new File(uri);
  if (file.exists) file.delete();
}



export async function copyFile(
  from: string,
  to: string
): Promise<void> {
  const source = new File(from);
  const destination = new File(to);

  source.copy(destination);
}



export async function moveFile(
  from: string,
  to: string
): Promise<void> {
  const source = new File(from);
  const destination = new File(to);

  source.move(destination);
}



export async function createFolder(path: string): Promise<void> {
  const dir = new Directory(path);
  if (!dir.exists) {
    dir.create({ intermediates: true });
  }
}

export async function getFileInfo(uri: string) {
  const file = new File(uri);

  return {
    exists: file.exists,
    size: file.size,
    uri: file.uri,
    modificationTime: file.modificationTime,
    creationTime: file.creationTime,
    md5: file.md5,
  };
}



export async function exportSnippet(
  snippet: Snippet,
  format: ExportFormat
): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeName = snippet.title.replace(/[^a-zA-Z0-9-_]/g, '_');

  let filename = '';
  let content = '';

  switch (format) {
    case 'json':
      filename = `${safeName}_${timestamp}.json`;
      content = JSON.stringify(snippet, null, 2);
      break;

    case 'js':
      filename = `${safeName}_${timestamp}.js`;
      content = `// ${snippet.title}\n\n${snippet.code}`;
      break;

    default:
      filename = `${safeName}_${timestamp}.txt`;
      content = `${snippet.title}\n\n${snippet.code}`;
      break;
  }  const file = new File(EXPORTS_DIR, filename);
  file.write(content);

  return file.uri;
}

export async function shareFile(uri: string): Promise<void> {
  const isAvailable = await Sharing.isAvailableAsync();
  if (isAvailable) {
    await Sharing.shareAsync(uri);
  }
}



export async function saveAttachment(
  sourceUri: string,
  snippetId: number
): Promise<string> {
  const filename = `snippet_${snippetId}_${Date.now()}.jpg`;

  const destination = new File(
    ATTACHMENTS_DIR,
    filename
  );

  const source = new File(sourceUri);

  source.copy(destination);

  return destination.uri;
}



export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;

  const sizes = ['B', 'KB', 'MB', 'GB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat(
    (bytes / Math.pow(k, i)).toFixed(1)
  )} ${sizes[i]}`;
}



export function getFileIcon(extension?: string): string {
  const icons: Record<string, string> = {
    js: '🟨',
    ts: '🔷',
    py: '🐍',
    java: '☕',
    go: '🐹',
    rs: '🦀',
    rb: '💎',
    php: '🐘',
    html: '🌐',
    css: '🎨',
    sql: '🗃️',
    sh: '💻',
    json: '📋',
    yaml: '⚙️',
    yml: '⚙️',
    md: '📝',
    txt: '📄',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🎞️',
    pdf: '📕',
    zip: '📦',
    tar: '📦',
  };

  return icons[extension?.toLowerCase() || ''] || '📄';
}