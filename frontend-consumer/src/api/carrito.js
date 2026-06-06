import api from './axios';

export const getCart = () => api.get('/carrito');

export const addItem = (idProducto, cantidad) =>
  api.post('/carrito', { id_producto: idProducto, cantidad });

export const removeItem = (idProducto) =>
  api.delete(`/carrito/${idProducto}`);

export const clearCart = () => api.delete('/carrito');
