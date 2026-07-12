import api from './api';

export const configuracionService = {
  getAll: async () => {
    const response = await api.get('/configuracion');
    return response.data;
  },

  getGrupo: async (grupo) => {
    const response = await api.get(`/configuracion/${grupo}`);
    return response.data;
  },

  update: async (configuraciones) => {
    const response = await api.put('/configuracion', { configuraciones });
    return response.data;
  },

  cambiarPassword: async (data) => {
    const response = await api.post('/cambiar-password', data);
    return response.data;
  }
};
