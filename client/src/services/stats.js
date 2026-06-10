import { api } from './api';

export const statsApi = {
  me: () => api.get('/stats/me'),
  student: (id) => api.get(`/stats/student/${id}`),
  teacher: (classId) => api.get(`/stats/teacher${classId ? `?classId=${classId}` : ''}`),
  roster: (classId) => api.get(`/stats/roster${classId ? `?classId=${classId}` : ''}`),
  exportUrl: (fmt) => `/api/stats/teacher/export.${fmt}`,
};
