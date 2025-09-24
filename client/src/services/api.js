import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed later
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // ✅ FIX: Don't redirect here, let components handle it
      console.warn('Authentication required - redirect handled by component');
      // The AuthProvider will set user to null, and routes will redirect properly
    }
    return Promise.reject(error);
  }
);

export default api;