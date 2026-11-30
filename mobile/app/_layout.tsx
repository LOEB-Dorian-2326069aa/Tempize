import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Colors } from '../constants/theme';
import { useAuthStore } from '../store/authStore';

WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {
  const {
    isAuthenticated,
    isHydrated,
    requiresOnboarding,
    restoreSession,
  } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (!isHydrated) return;

    const inAuthGroup = segments[0] === '(auth)';
    const isOnboardingScreen = segments.join('/') === '(auth)/onboarding';

    if (!isAuthenticated && !inAuthGroup) {
      // Compte obligatoire : redirection immédiate vers l'authentification
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup && !isOnboardingScreen) {
      router.replace(
        requiresOnboarding
          ? { pathname: '/(auth)/onboarding', params: { mode: 'google' } }
          : '/(tabs)/swipe',
      );
    }
  }, [isAuthenticated, isHydrated, requiresOnboarding, segments, router]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.light.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ headerShown: true, title: 'Page introuvable' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
});
