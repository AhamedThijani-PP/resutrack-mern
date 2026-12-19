import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

export const fetchApplications = (params = {}) =>
  api.get('/applications', { params }).then((r) => r.data.data);

export const createApplication = (payload) =>
  api.post('/applications', payload).then((r) => r.data.data);

export const updateApplication = (id, payload) =>
  api.patch(`/applications/${id}`, payload).then((r) => r.data.data);

export const deleteApplication = (id) =>
  api.delete(`/applications/${id}`).then((r) => r.data);

export const analyzeResume = (id, file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return api.post(`/applications/${id}/analyze`, formData).then((r) => r.data.data);
};
