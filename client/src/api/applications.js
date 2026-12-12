import { api } from './client.js';

export const applicationsApi = {
  list: (params) => api.get('/applications', { params }).then((r) => r.data.data),
  stats: () => api.get('/applications/stats').then((r) => r.data.data),
  get: (id) => api.get(`/applications/${id}`).then((r) => r.data.data),
  create: (data) => api.post('/applications', data).then((r) => r.data.data),
  update: (id, data) => api.put(`/applications/${id}`, data).then((r) => r.data.data),
  remove: (id) => api.delete(`/applications/${id}`),
};
