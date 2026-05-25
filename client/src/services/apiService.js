import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  signup: (data) => apiClient.post('/auth/signup', data),
  login: (data) => apiClient.post('/auth/login', data),
  getMe: () => apiClient.get('/auth/me'),
  logout: () => localStorage.removeItem('token')
};

export const semesterService = {
  getAll: () => apiClient.get('/semesters'),
  create: (data) => apiClient.post('/semesters', data),
  update: (id, data) => apiClient.put(`/semesters/${id}`, data),
  delete: (id) => apiClient.delete(`/semesters/${id}`)
};

export const subjectService = {
  getBysSemester: (semesterId) => apiClient.get(`/subjects/${semesterId}`),
  create: (data) => apiClient.post('/subjects', data),
  update: (id, data) => apiClient.put(`/subjects/${id}`, data),
  delete: (id) => apiClient.delete(`/subjects/${id}`)
};

export const marksheetService = {
  parse: (data) => apiClient.post('/marksheets/parse', data),
  extract: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/marksheets/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  predictNext: (payload) => apiClient.post('/marksheets/predict/next', payload),
  predictTarget: (payload) => apiClient.post('/marksheets/predict/target', payload)
};

export default apiClient;

