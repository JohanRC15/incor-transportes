import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
    withCredentials: true, // Importante para Sanctum
    withXSRFToken: true,   // Enviar X-XSRF-TOKEN en peticiones cross-origin
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            console.error('No autenticado');
        }
        return Promise.reject(error);
    }
);

export default api;
