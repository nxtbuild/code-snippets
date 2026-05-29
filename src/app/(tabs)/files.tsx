import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Directory } from 'expo-file-system';

import { useTheme } from '../../hooks/useTheme';
import {
  listDirectory,
  deleteFile,
  createFolder,
  VAULT_DIR,
  formatFileSize,
  getFileIcon,
  shareFile,
} from '../../services/fileSystem';

import { FileItem } from '../../types';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function FilesScreen() {
  const { colors } = useTheme();

  const [currentPath, setCurrentPath] = useState<string>(VAULT_DIR.uri);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

const [pathHistory, setPathHistory] = useState<string[]>([]);

 const insets = useSafeAreaInsets();
  const pathParts = currentPath
    .replace(VAULT_DIR.uri,  'Files/')
    .split('/')
    .filter(Boolean);

 const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await listDirectory(new Directory(currentPath));
      setFiles(items);
    } catch {
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, [currentPath]);

  useEffect(() => {
    load();
  }, [load]);

  const navigateTo = (path: string) => {
    setPathHistory(prev => [...prev, currentPath]);
    setCurrentPath(path);
  };

  const navigateBack = () => {
    if (pathHistory.length > 0) {
      const prev = pathHistory[pathHistory.length - 1];
      setPathHistory(h => h.slice(0, -1));
      setCurrentPath(prev);
    }
  };

  const handleDelete = (file: FileItem) => {
    Alert.alert(
      'Delete File',
      `Are you sure you want to delete "${file.name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteFile(file.uri);
            load();
          },
        },
      ]
    );
  };

 const handleCreateFolder = async () => {
  if (!newFolderName.trim()) return;

  try {
    const folderPath =
      currentPath.endsWith('/')
        ? currentPath + newFolderName.trim()
        : currentPath + '/' + newFolderName.trim();

    await createFolder(folderPath);

    setNewFolderName('');
    setShowNewFolder(false);

    load();
  } catch (e: any) {
    Alert.alert('Error', e.message);
  }
};

  const handleShare = async (file: FileItem) => {
    try {
      await shareFile(file.uri);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const renderItem = ({ item }: { item: FileItem }) => (
    <TouchableOpacity
       onPress={() => item.isDirectory && navigateTo(item.uri)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
       
        gap: Spacing.md,
      }}
      activeOpacity={item.isDirectory ? 0.7 : 1}
    >
      <Text style={{ fontSize: 28 }}>
        {item.isDirectory ? '📁' : getFileIcon(item.extension)}
      </Text>

      <View style={{ flex: 1, gap: 2 }}>
        <Text
          numberOfLines={1}
          style={{
            color: colors.text,
            fontSize: FontSize.md,
            fontWeight: '600',
          }}
        >
          {item.name}
        </Text>

        <Text
          style={{
            color: colors.textTertiary,
            fontSize: FontSize.xs,
          }}
        >
          {item.isDirectory
            ? 'Folder'
            : `${formatFileSize(item.size)} · ${new Date(
                item.modificationTime * 1000
              ).toLocaleDateString()}`}
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: 8,
        }}
      >
        {!item.isDirectory && (
          <TouchableOpacity
            onPress={() => handleShare(item)}
            style={{ padding: 6 }}
          >
            <Ionicons
              name="share-outline"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {currentPath !== VAULT_DIR.uri && (
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={{ padding: 6 }}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={colors.red}
            />
          </TouchableOpacity>
        )}

        {item.isDirectory && (
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textTertiary}
          />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      {/* Breadcrumb */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: Spacing.md,
          paddingVertical: Spacing.sm,
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderColor: colors.border,
          gap: 6,
          flexWrap: 'wrap',
        }}
      >
        {pathHistory.length > 0 && (
          <TouchableOpacity
            onPress={navigateBack}
            style={{ marginRight: 4 }}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={colors.accentLight}
            />
          </TouchableOpacity>
        )}

        {pathParts.map((part, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <Ionicons
                name="chevron-forward"
                size={14}
                color={colors.textTertiary}
              />
            )}

            <Text
              style={{
                color:
                  i === pathParts.length - 1
                    ? colors.text
                    : colors.textSecondary,
                fontSize: FontSize.sm,
                fontWeight:
                  i === pathParts.length - 1 ? '700' : '400',
              }}
            >
              {part}
            </Text>
          </React.Fragment>
        ))}
      </View>

      <FlatList
        data={files}
        keyExtractor={item => item.uri}
        contentContainerStyle={{
          padding: Spacing.md,
          flexGrow: 1,
          
        }}
        ListEmptyComponent={
          !loading ? (
            <View
              style={{
                alignItems: 'center',
                paddingTop: 60,
                gap: 12,
              }}
            >
              <Ionicons
                name="folder-open-outline"
                size={48}
                color={colors.textTertiary}
              />

              <Text
                style={{
                  color: colors.textTertiary,
                  fontSize: FontSize.md,
                }}
              >
                This folder is empty
              </Text>
            </View>
          ) : null
        }
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={load}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom bar */}
      <View
        style={{
          flexDirection: 'row',
          padding: Spacing.md,
         
          borderColor: colors.border,
          gap: Spacing.sm,
        }}
      >
        

        <TouchableOpacity
          onPress={() => setShowNewFolder(true)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: colors.accentDim,
            paddingHorizontal: 14,
            paddingVertical: 9,
            borderRadius: BorderRadius.md,
            borderWidth: 1,
            borderColor: colors.accentLight + '44',
            marginLeft: 'auto',
          }}
        >
          <Ionicons
            name="folder-open"
            size={16}
            color={colors.accentLight}
          />

          <Text
            style={{
              color: colors.accentLight,
              fontSize: FontSize.sm,
              fontWeight: '600',
            }}
          >
            New Folder
          </Text>
        </TouchableOpacity>
      </View>

      {/* New Folder Modal */}
      <Modal
        visible={showNewFolder}
        transparent
        animationType="fade"
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: '#00000088',
            justifyContent: 'center',
            padding: Spacing.xl,
          }}
          activeOpacity={1}
          onPress={() => setShowNewFolder(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{
              backgroundColor: colors.surface,
              borderRadius: BorderRadius.lg,
              padding: Spacing.lg,
              borderWidth: 1,
              borderColor: colors.border,
              gap: Spacing.md,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: FontSize.lg,
                fontWeight: '700',
              }}
            >
              New Folder
            </Text>

            <TextInput
              value={newFolderName}
              onChangeText={setNewFolderName}
              placeholder="Folder name"
              placeholderTextColor={colors.textTertiary}
              autoFocus
              style={{
                color: colors.text,
                fontSize: FontSize.md,
                backgroundColor: colors.surfaceElevated,
                borderRadius: BorderRadius.md,
                padding: Spacing.md,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            />

            <View
              style={{
                flexDirection: 'row',
                gap: Spacing.sm,
              }}
            >
              <TouchableOpacity
                onPress={() => setShowNewFolder(false)}
                style={{
                  flex: 1,
                  padding: 13,
                  borderRadius: BorderRadius.md,
                  backgroundColor: colors.surfaceElevated,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontWeight: '600',
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleCreateFolder}
                style={{
                  flex: 1,
                  padding: 13,
                  borderRadius: BorderRadius.md,
                  backgroundColor: colors.accent,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: '#fff',
                    fontWeight: '700',
                  }}
                >
                  Create
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}