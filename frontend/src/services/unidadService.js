import api from './api';

export const unidadService = {
  getUnidades: async (params = {}) => {
    const response = await api.get('/unidades', { params });
    return response.data;
  },

  getUnidad: async (id) => {
    const response = await api.get(`/unidades/${id}`);
    return response.data;
  },

  createUnidad: async (formData) => {
    const response = await api.post('/unidades', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateUnidad: async (id, formData) => {
    formData.append('_method', 'PUT');
    const response = await api.post(`/unidades/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  importUnidades: async (unidades) => {
    const response = await api.post('/unidades/importar', { unidades });
    return response.data;
  },
  deleteUnidad: async (id) => {
    const response = await api.delete(`/unidades/${id}`);
    return response.data;
  },

  getFotoUrl: (id) => {
    return `${api.defaults.baseURL}/unidades/${id}/foto`;
  },

  // Documentos
  getDocumentos: async (unidadId) => {
    const response = await api.get(`/unidades/${unidadId}/documentos`);
    return response.data;
  },

  uploadDocumento: async (unidadId, tipo, archivo, emision, vencimiento) => {
    const formData = new FormData();
    formData.append('tipo_documento', tipo);
    formData.append('archivo', archivo);
    if (emision) formData.append('fecha_emision', emision);
    if (vencimiento) formData.append('fecha_vencimiento', vencimiento);

    const response = await api.post(`/unidades/${unidadId}/documentos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteDocumento: async (documentoId) => {
    const response = await api.delete(`/unidad-documentos/${documentoId}`);
    return response.data;
  },

  downloadDocumento: async (documentoId) => {
    const response = await api.get(`/unidad-documentos/${documentoId}/descargar`, {
      responseType: 'blob'
    });
    return response;
  }
};
