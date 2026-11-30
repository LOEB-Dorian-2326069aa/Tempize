import { create } from 'zustand';
import { api, setAuthToken } from '../services/api';
import {
  readAuthToken,
  removeAuthToken,
  saveAuthToken,
} from '../services/authSessionStorage';

export interface Tag {
  id_tag: number;
  libelle: string;
}

export interface UserProfile {
  id_utilisateur: number;
  prenom?: string;
  nom?: string;
  pseudo?: string;
  email: string;
  photo?: string | null;
  bio?: string | null;
  est_premium: boolean;
  date_fin_premium?: string | null;
  tags?: Tag[];
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  location: { latitude: number; longitude: number };

  restoreSession: () => Promise<void>;
  login: (email: string, mot_de_passe: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  register: (data: {
    prenom: string;
    nom?: string;
    pseudo?: string;
    email: string;
    mot_de_passe: string;
    bio?: string;
    tag_ids?: number[];
  }) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  setLocation: (lat: number, lng: number) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,
  error: null,
  // Coordonnées par défaut : Lyon (Place Bellecour)
  location: { latitude: 45.757814, longitude: 4.832011 },

  restoreSession: async () => {
    if (get().isHydrated) return;

    try {
      const token = await readAuthToken();
      if (get().isHydrated) return;

      setAuthToken(token);
      set({
        token,
        isAuthenticated: Boolean(token),
        isHydrated: true,
      });
    } catch (error) {
      if (get().isHydrated) return;

      console.error('Impossible de restaurer la session.', error);
      setAuthToken(null);
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        isHydrated: true,
        error: 'Impossible de restaurer la session. Reconnecte-toi.',
      });
    }
  },

  login: async (email: string, mot_de_passe: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<{ access_token: string; user: UserProfile }>(
        '/auth/login',
        { email, mot_de_passe },
      );
      await saveAuthToken(res.access_token);
      setAuthToken(res.access_token);
      set({
        token: res.access_token,
        user: res.user,
        isAuthenticated: true,
        isHydrated: true,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  googleLogin: async (idToken: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<{ access_token: string; user: UserProfile }>(
        '/auth/google',
        { idToken },
      );
      await saveAuthToken(res.access_token);
      setAuthToken(res.access_token);
      set({
        token: res.access_token,
        user: res.user,
        isAuthenticated: true,
        isHydrated: true,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const loc = get().location;
      const res = await api.post<{ access_token: string; user: UserProfile }>(
        '/auth/register',
        {
          ...data,
          latitude: loc.latitude,
          longitude: loc.longitude,
        },
      );
      await saveAuthToken(res.access_token);
      setAuthToken(res.access_token);
      set({
        token: res.access_token,
        user: res.user,
        isAuthenticated: true,
        isHydrated: true,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    await removeAuthToken();
    setAuthToken(null);
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isHydrated: true,
    });
  },

  fetchMe: async () => {
    if (!get().token) return;
    try {
      const user = await api.get<UserProfile>('/auth/me');
      set({ user });
    } catch {
      await get().logout();
    }
  },

  setLocation: (latitude: number, longitude: number) => {
    set({ location: { latitude, longitude } });
  },

  clearError: () => set({ error: null }),
}));
