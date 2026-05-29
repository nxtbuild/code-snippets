import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../hooks/useTheme';
import { initializeFileSystem } from '../services/fileSystem';
import { getDatabase } from '../services/database';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function AppContent() {
  const { colors, theme } = useTheme();

  useEffect(() => {
    
    // Initialize DB and FS on startup
    Promise.all([
      getDatabase(),
      initializeFileSystem(),
    ]).catch(console.error);
  }, []);

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '700', fontSize: 17 },
          contentStyle: { backgroundColor: colors.background },
          
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="snippet/create"
          options={{ title: 'New Snippet', presentation: 'modal' }}
        />
        <Stack.Screen
          name="snippet/[id]"
          options={{ title: 'Snippet Details' }}
        />
        <Stack.Screen
          name="snippet/edit/[id]"
          options={{ title: 'Edit Snippet', presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}