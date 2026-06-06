import api from './axios';

export const login = (usuario, contrasenia) =>
  api.post('/auth/login', { usuario, contrasenia });

export const register = (data) =>
  api.post('/auth/register', data);

export const getPerfil = () =>
  api.get('/auth/perfil');
