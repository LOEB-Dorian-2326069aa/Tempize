import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const AUTH_TOKEN_KEY = 'tempize.auth-token';
const GOOGLE_ONBOARDING_REQUIRED_KEY = 'tempize.google-onboarding-required';

export async function readAuthToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof window === 'undefined'
      ? null
      : window.localStorage.getItem(AUTH_TOKEN_KEY);
  }

  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export async function saveAuthToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      throw new Error('Le stockage de session Web est indisponible.');
    }

    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

export async function removeAuthToken(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      throw new Error('Le stockage de session Web est indisponible.');
    }

    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(GOOGLE_ONBOARDING_REQUIRED_KEY);
    return;
  }

  await Promise.all([
    SecureStore.deleteItemAsync(AUTH_TOKEN_KEY),
    SecureStore.deleteItemAsync(GOOGLE_ONBOARDING_REQUIRED_KEY),
  ]);
}

export async function readGoogleOnboardingRequired(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return typeof window !== 'undefined' &&
      window.localStorage.getItem(GOOGLE_ONBOARDING_REQUIRED_KEY) === 'true';
  }

  return (await SecureStore.getItemAsync(GOOGLE_ONBOARDING_REQUIRED_KEY)) === 'true';
}

export async function saveGoogleOnboardingRequired(required: boolean): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      throw new Error('Le stockage de session Web est indisponible.');
    }

    if (required) {
      window.localStorage.setItem(GOOGLE_ONBOARDING_REQUIRED_KEY, 'true');
    } else {
      window.localStorage.removeItem(GOOGLE_ONBOARDING_REQUIRED_KEY);
    }
    return;
  }

  if (required) {
    await SecureStore.setItemAsync(GOOGLE_ONBOARDING_REQUIRED_KEY, 'true');
  } else {
    await SecureStore.deleteItemAsync(GOOGLE_ONBOARDING_REQUIRED_KEY);
  }
}
