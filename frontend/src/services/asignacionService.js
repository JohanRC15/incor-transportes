import api from './api';

export const asignacionService = {
  getByPersona: async (personaId) => {
    const response = await api.get(`/personas/${personaId}/asignaciones`);
    return response.data;
  },

  getByUnidad: async (unidadId) => {
    const response = await api.get(`/unidades/${unidadId}/asignaciones`);
    return response.data;
  },

  crear: async (data) => {
    const response = await api.post('/asignaciones', data);
    return response.data;
  },

  finalizar: async (id, data) => {
    const response = await api.put(`/asignaciones/${id}/finalizar`, data);
    return response.data;
  }
};
