import { create } from 'zustand';
import { api, setAccessToken, setAuthLostHandler } from '@/services/api';
import i18n from '@/i18n';

export const useAuth = create((set, get) => ({
  user: null,
  status: 'idle', // idle | loading | authenticated | guest
  error: null,

  /** Called once on app boot — restores a session from the refresh cookie. */
  async bootstrap() {
    set({ status: 'loading' });
    try {
      const { accessToken } = await api.post('/auth/refresh');
      setAccessToken(accessToken);
      const { user } = await api.get('/auth/me');
      get()._applyUser(user);
      set({ status: 'authenticated', user });
    } catch {
      set({ status: 'guest', user: null });
    }
  },

  async login(credentials) {
    set({ error: null });
    const { user, accessToken } = await api.post('/auth/login', credentials);
    setAccessToken(accessToken);
    get()._applyUser(user);
    set({ user, status: 'authenticated' });
    return user;
  },

  async register(payload) {
    set({ error: null });
    const { user, accessToken } = await api.post('/auth/register', payload);
    setAccessToken(accessToken);
    get()._applyUser(user);
    set({ user, status: 'authenticated' });
    return user;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      set({ user: null, status: 'guest' });
    }
  },

  // Sync UI locale with the user's stored preference.
  _applyUser(user) {
    if (user?.locale && i18n.resolvedLanguage !== user.locale) {
      i18n.changeLanguage(user.locale);
    }
  },
}));

// When refresh fails mid-session, drop to guest.
setAuthLostHandler(() => useAuth.setState({ user: null, status: 'guest' }));
