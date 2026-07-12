import api from './api';

export const personaSubmoduloService = {
  // FONDO DE AHORRO
  getFondos: async (personaId) => {
    const response = await api.get(`/personas/${personaId}/fondo-ahorro`);
    return response.data;
  },
  createFondo: async (personaId, data) => {
    const response = await api.post(`/personas/${personaId}/fondo-ahorro`, data);
    return response.data;
  },
  deleteFondo: async (id) => {
    const response = await api.delete(`/fondo-ahorro/${id}`);
    return response.data;
  },

  // CARNET DE VACUNACIÓN
  getVacunas: async (personaId) => {
    const response = await api.get(`/personas/${personaId}/vacunas`);
    return response.data;
  },
  createVacuna: async (personaId, data) => {
    const response = await api.post(`/personas/${personaId}/vacunas`, data);
    return response.data;
  },
  deleteVacuna: async (id) => {
    const response = await api.delete(`/vacunas/${id}`);
    return response.data;
  },

  // SANCIONES
  getSanciones: async (personaId) => {
    const response = await api.get(`/personas/${personaId}/sanciones`);
    return response.data;
  },
  createSancion: async (personaId, data) => {
    const response = await api.post(`/personas/${personaId}/sanciones`, data);
    return response.data;
  },
  updateSancion: async (id, data) => {
    const response = await api.put(`/sanciones/${id}`, data);
    return response.data;
  },
  deleteSancion: async (id) => {
    const response = await api.delete(`/sanciones/${id}`);
    return response.data;
  },

  // AVAL INTERNO
  getAvales: async (personaId) => {
    const response = await api.get(`/personas/${personaId}/avales`);
    return response.data;
  },
  createAval: async (personaId, data) => {
    const response = await api.post(`/personas/${personaId}/avales`, data);
    return response.data;
  },
  updateAval: async (id, data) => {
    const response = await api.put(`/avales/${id}`, data);
    return response.data;
  },
  deleteAval: async (id) => {
    const response = await api.delete(`/avales/${id}`);
    return response.data;
  }
};
