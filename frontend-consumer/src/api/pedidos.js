import api from './axios';

export const getPedidos = () => api.get('/pedidos');

export const getPedido = (id) => api.get(`/pedidos/${id}`);

export const createPedido = (data) =>
  api.post('/pedidos', data);

export const cancelPedido = (id) =>
  api.put(`/pedidos/${id}/cancelar`);
