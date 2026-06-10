import { api } from './api';

export const hintsApi = {
  levels: (attemptId, questionId) => api.get(`/attempts/${attemptId}/hints/${questionId}/levels`),
  reveal: (attemptId, questionId, level) => api.post(`/attempts/${attemptId}/hint`, { questionId, level }),
};
