import api from './api';

export const personaService = {
  getAll: async (params = {}) => {
    const response = await api.get('/personas', { params });
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/personas/stats');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/personas/${id}`);
    return response.data;
  },

  create: async (data) => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await api.post('/personas', data, config);
    return response.data;
  },

  update: async (id, data) => {
    let response;
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      response = await api.post(`/personas/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      response = await api.put(`/personas/${id}`, data);
    }
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/personas/${id}`);
    return response.data;
  },

  uploadPhoto: async (id, file) => {
    const formData = new FormData();
    formData.append('foto', file);
    const response = await api.post(`/personas/${id}/foto`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  importPersonas: async (personas) => {
    const response = await api.post('/personas/importar', { personas });
    return response.data;
  },

  getDocumentos: async (personaId) => {
    const response = await api.get(`/personas/${personaId}/documentos`);
    return response.data;
  },

  uploadDocumento: async (personaId, tipoDocumento, file, fechaEmision = '', fechaVencimiento = '') => {
    const formData = new FormData();
    formData.append('tipo_documento', tipoDocumento);
    formData.append('archivo', file);
    if (fechaEmision) formData.append('fecha_emision', fechaEmision);
    if (fechaVencimiento) formData.append('fecha_vencimiento', fechaVencimiento);
    const response = await api.post(`/personas/${personaId}/documentos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteDocumento: async (documentoId) => {
    const response = await api.delete(`/documentos/${documentoId}`);
    return response.data;
  },

  downloadDocumento: async (documentoId) => {
    const response = await api.get(`/documentos/${documentoId}/descargar`, {
      responseType: 'blob'
    });
    return response;
  }
};
