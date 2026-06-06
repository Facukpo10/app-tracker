import api from './axios';
import { ID_NEGOCIO } from '../config';

export const getProductos = () => api.get(`/productos?id_negocio=${ID_NEGOCIO}`);
export const getProducto = (id) => api.get(`/productos/${id}`);
export const createProducto = (data) => api.post('/productos', { ...data, id_negocio: ID_NEGOCIO });
export const updateProducto = (id, data) => api.put(`/productos/${id}`, data);
export const deleteProducto = (id) => api.delete(`/productos/${id}`);
