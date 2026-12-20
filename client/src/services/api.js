import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 12000 });
const unwrap = response => response.data;

export const applicationsApi = {
  list: params => api.get('/applications', { params }).then(unwrap),
  stats: () => api.get('/applications/stats').then(unwrap),
  get: id => api.get(`/applications/${id}`).then(unwrap),
  create: body => api.post('/applications', body).then(unwrap),
  update: (id, body) => api.put(`/applications/${id}`, body).then(unwrap),
  remove: id => api.delete(`/applications/${id}`).then(unwrap),
  health: () => api.get('/health').then(unwrap)
};

export function getApiError(error) {
  if (error.response?.data?.errors) return Object.values(error.response.data.errors).join(' ');
  return error.response?.data?.message || (error.code === 'ECONNABORTED' ? 'The server took too long to respond.' : 'Could not reach the API. Start the server and check your connection.');
}
