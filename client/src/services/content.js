import { api } from './api';

export const contentApi = {
  // Topics
  listTopics: () => api.get('/content/topics'),
  getTopic: (id) => api.get(`/content/topics/${id}`),
  createTopic: (body) => api.post('/content/topics', body),
  updateTopic: (id, body) => api.put(`/content/topics/${id}`, body),
  deleteTopic: (id) => api.del(`/content/topics/${id}`),

  // Subtopics
  listSubtopics: (topicId) =>
    api.get(`/content/subtopics${topicId ? `?topicId=${topicId}` : ''}`),
  createSubtopic: (body) => api.post('/content/subtopics', body),

  // Questions
  listQuestions: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v != null && v !== ''),
    ).toString();
    return api.get(`/content/questions${qs ? `?${qs}` : ''}`);
  },
  getQuestion: (id) => api.get(`/content/questions/${id}`),
  createQuestion: (body) => api.post('/content/questions', body),
  updateQuestion: (id, body) => api.put(`/content/questions/${id}`, body),
  deleteQuestion: (id) => api.del(`/content/questions/${id}`),
};
