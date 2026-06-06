import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [cliente, setCliente] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api
        .get('/auth/perfil')
        .then((res) => setCliente(res.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (usuario, contrasenia) => {
    const res = await api.post('/auth/login', { usuario, contrasenia });
    const { token, cliente: c } = res.data;
    localStorage.setItem('token', token);
    setCliente(c);
    return c;
  };

  const registerUser = async (data) => {
    const res = await api.post('/auth/register', data);
    const { token, cliente: c } = res.data;
    localStorage.setItem('token', token);
    setCliente(c);
    return c;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setCliente(null);
  };

  return (
    <AuthContext.Provider value={{ cliente, loading, login, register: registerUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
