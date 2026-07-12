import api from './api';

export const authService = {
  // Inicializa la cookie CSRF
  csrf: () => api.get('/sanctum/csrf-cookie', { baseURL: import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000' }),
  
  // Realiza el login
  login: async (credentials) => {
    await authService.csrf();
    const response = await api.post('/login', credentials);
    return response.data;
  },

  // Cierra sesión
  logout: async () => {
    const response = await api.post('/logout');
    return response.data;
  },

  // Obtiene la info del usuario actual
  getMe: async () => {
    const response = await api.get('/me');
    return response.data;
  }
};
