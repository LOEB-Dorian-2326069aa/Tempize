import { Tabs } from 'expo-router';
import { styles } from '../../styles/tabs/tabs-layout.styles';

/**
 * Layout des onglets — Expo Router Tabs avec tabBar native cachée.
 * Chaque écran déclare son propre <BottomNav /> pour la navigation.
 * Les écrans sont déclarés ici pour qu'Expo Router les connaisse.
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // On cache la tabBar native — BottomNav custom est dans chaque écran
        tabBarStyle: styles.hiddenTabBar,
      }}
    >
      <Tabs.Screen
        name="swipe"
        options={{ title: 'Découvrir' }}
      />
      <Tabs.Screen
        name="create"
        options={{ title: 'Créer' }}
      />
      <Tabs.Screen
        name="events"
        options={{ title: 'Événements' }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil' }}
      />
      <Tabs.Screen
        name="map"
        options={{ title: 'Carte', href: null }}
      />
    </Tabs>
  );
}
