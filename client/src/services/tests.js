import { api } from './api';

export const testsApi = {
  list: () => api.get('/tests'),
  practice: (topicId) => api.post('/tests/practice', { topicId }),
  get: (id) => api.get(`/tests/${id}`),
  create: (body) => api.post('/tests', body),
  update: (id, body) => api.put(`/tests/${id}`, body),
  publish: (id, isPublished = true) => api.post(`/tests/${id}/publish`, { isPublished }),
  remove: (id) => api.del(`/tests/${id}`),
};

export const attemptsApi = {
  start: (testId, locale) => api.post('/attempts/start', { testId, locale }),
  state: (id) => api.get(`/attempts/${id}`),
  answer: (id, body) => api.put(`/attempts/${id}/answer`, body),
  submit: (id) => api.post(`/attempts/${id}/submit`),
  review: (id) => api.get(`/attempts/${id}/review`),
  history: () => api.get('/attempts/history'),
};
