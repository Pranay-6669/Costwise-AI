import axios from 'axios';

const api = axios.create({
  baseURL: '', // Handled by Vite proxy
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add global response interceptor for clean error feedback
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'A network error occurred. Please try again.';
    console.error('[API Error]:', message);
    return Promise.reject(new Error(message));
  }
);

export default api;
