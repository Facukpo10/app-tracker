import api from './axios';
import { ID_NEGOCIO } from '../config';

export const getPedidos = (estado) => {
  const params = { id_negocio: ID_NEGOCIO };
  if (estado) params.estado = estado;
  return api.get('/negocio/pedidos', { params });
};

export const getPedido = (id) => api.get(`/negocio/pedidos/${id}`);

export const updateEstado = (id, estado) => api.put(`/negocio/pedidos/${id}/estado`, { estado });

export const createPedido = (data) => api.post('/negocio/pedidos', data);

export const getEstadisticas = () => api.get('/negocio/estadisticas', { params: { id_negocio: ID_NEGOCIO } });
