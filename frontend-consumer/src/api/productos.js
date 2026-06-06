import api from './axios';
import { ID_NEGOCIO } from '../config';

export const getProductos = () =>
  api.get(`/productos?id_negocio=${ID_NEGOCIO}`);
