import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth API
export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.account));
  }
  return response.data;
};

export const signup = async (username, password, role = 'user') => {
  const response = await api.post('/auth/signup', { username, password, role });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

export const getLogs = async () => {
  const response = await api.get('/logs');
  return response.data;
};

export const registerFace = async (imageFile, name) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('name', name);
  const response = await api.post('/register', formData);
  return response.data;
};

export const recognizeFace = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  const response = await api.post('/recognize', formData);
  return response.data;
};

export const getUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const registerFaceMultiple = async (imageFile, name) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('name', name);
  const response = await api.post('/register-multiple', formData);
  return response.data;
};

export const recognizeAllFaces = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  const response = await api.post('/recognize-all', formData);
  return response.data;
};

export const detectFaces = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  const response = await api.post('/detect-faces', formData);
  return response.data;
};

export default api;
