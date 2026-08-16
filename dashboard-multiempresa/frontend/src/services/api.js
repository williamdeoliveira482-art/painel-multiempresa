import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

export const empresasApi = {
  list: () => api.get('/empresas').then((r) => r.data),
  create: (data) => api.post('/empresas', data).then((r) => r.data),
  update: (id, data) => api.put(`/empresas/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/empresas/${id}`),
};

export const financeiroApi = {
  list: (empresaId) =>
    api.get('/financeiro', { params: empresaId ? { empresa_id: empresaId } : {} }).then((r) => r.data),
  create: (data) => api.post('/financeiro', data).then((r) => r.data),
  update: (id, data) => api.put(`/financeiro/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/financeiro/${id}`),
};

export const dashboardApi = {
  summary: (empresaId) =>
    api.get('/dashboard/summary', { params: empresaId ? { empresa_id: empresaId } : {} }).then((r) => r.data),
};
