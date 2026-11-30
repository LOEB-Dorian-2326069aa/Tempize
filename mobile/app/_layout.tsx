import { StyleSheet, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { registerForPushNotifications } from '@/utils/registerForPushNotificationsAsync';
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { useAuthStore } from '../store/authStore';
import { Colors } from '../constants/theme';

WebBrowser.maybeCompleteAuthSession();

// test de notif : mettre à false pour arrêter les notifications (repetition de 240 sec)
const NOTIF_TEST = false;

// function qui envoit une notif locale qui se répète toutes les x secondes
async function startTestNotifications() {

  // supprime les anciennes notifications programmées
  await Notifications.cancelAllScheduledNotificationsAsync();

  // si test desactivé
  if (!NOTIF_TEST) return;

  // fait la notif
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Test application Tempize',
      body: 'Anonce',
      data: { type: 'announcement', eventId: 1 },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 30,
      repeats: true,
      channelId: 'default',
    },
  });

  console.log('Notifications de test envoyé');
}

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
    // Pas de notifications sur le web
    if (Platform.OS === 'web') return;

    // Token (échoue dans Expo Go sur Android, c'est normal), puis le test
    registerForPushNotifications()
      .then((token) => console.log('Expo push token:', token))
      .catch((e) => console.warn('Push registration failed', e))
      .finally(() => startTestNotifications());

    // Quand on tape sur une notification
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      console.log('Notification tapée :', data);
    });

    // Nettoyage quand le composant disparaît
    return () => {
      sub.remove();
    };
  },[]);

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
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#121212' },
        }}
      >
        <Stack.Screen
          name="create-event"
          options={{
            title: "Créer un événement",
            headerShown: true,
          }}
        />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ headerShown: true, title: 'Page introuvable' }} />
      </Stack>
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
