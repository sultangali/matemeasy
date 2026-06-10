import { api } from './api';

export const gamificationApi = {
  achievements: () => api.get('/gamification/achievements'),
  leaderboard: (scope = 'global') => api.get(`/gamification/leaderboard?scope=${scope}`),
  level: () => api.get('/gamification/level'),
  startDaily: (locale) => api.post('/gamification/daily/start', { locale }),
  notifications: () => api.get('/gamification/notifications'),
  readNotifications: () => api.post('/gamification/notifications/read'),
  piEasterEgg: () => api.post('/gamification/easter-egg/pi'),
};
