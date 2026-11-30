import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';


// Comportement quand une notif arrive app OUVERTE
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function handleRegistrationError(errorMessage: string) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

// Récupérer le token
export async function registerForPushNotifications() {
  // verification vrai si l'application s'exécute sur un appareil réel renvoie null si on est en émulation
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  
  // configure le canal de notifications Android avec une importance maximale
 if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
      });
    } catch (e) {
      // ,note : peut échouer dans Expo Go sans token, on continue quand même pour demander la permission
      console.warn('Création du canal Android impossible (Expo Go)', e);
    }
  }

  // Demande les permissions des notification.
  let { status } = await Notifications.getPermissionsAsync();
  
  if (status !== 'granted') {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== 'granted') return null;

  // Dans Expo Go, Android ne donne pas de token push
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    console.log('Expo Go détecté : pas de token push (il faut une build de développement)');
    return null;
  }

  const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;

  if (!projectId) {
    handleRegistrationError('Project ID not found');
  }
  try {
    const pushTokenString = (
      await Notifications.getExpoPushTokenAsync({
        projectId,
      })
    ).data;
    console.log(pushTokenString);
    return pushTokenString;
  } catch (e: unknown) {
    handleRegistrationError(`${e}`);
  }

  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data; // "ExponentPushToken[...]"
}