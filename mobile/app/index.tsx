import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/authStore';

export default function Index() {
  const { isAuthenticated, isHydrated, requiresOnboarding } = useAuthStore();

  if (!isHydrated) {
    return null;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (requiresOnboarding) {
    return (
      <Redirect
        href={{ pathname: '/(auth)/onboarding', params: { mode: 'google' } }}
      />
    );
  }

  return <Redirect href="/(tabs)/swipe" />;
}
