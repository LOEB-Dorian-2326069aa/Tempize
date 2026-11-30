import { useEffect, useRef } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { registerForPushNotifications } from '@/utils/registerForPushNotificationsAsync';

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


  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#121212' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ headerShown: true, title: 'Page introuvable' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
});